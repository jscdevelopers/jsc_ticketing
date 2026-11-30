import {Injectable,inject} from '@angular/core';
import {HttpErrorResponse} from '@angular/common/http';
import {Api} from './api';
export interface PendingFile {id:string;file:File;classification:string;version?:number;error?:string;}
@Injectable({providedIn:'root'})
export class FileDrafts {
 private api=inject(Api);private database?:Promise<IDBDatabase>;
 private open(){return this.database??=new Promise<IDBDatabase>((resolve,reject)=>{const request=indexedDB.open('jsc-private-file-drafts',1);request.onupgradeneeded=()=>request.result.createObjectStore('queues');request.onsuccess=()=>resolve(request.result);request.onerror=()=>reject(new Error('This browser could not save selected files. Free browser storage and retry.'));});}
 private async transaction<T>(action:(store:IDBObjectStore)=>IDBRequest<T>):Promise<T>{const db=await this.open();return new Promise((resolve,reject)=>{const tx=db.transaction('queues','readwrite'),request=action(tx.objectStore('queues'));tx.oncomplete=()=>resolve(request.result);tx.onerror=()=>reject(new Error('Selected files could not be saved in this browser. Free storage and retry.'));tx.onabort=tx.onerror;});}
 async load(scope:string):Promise<PendingFile[]>{return(await this.transaction(store=>store.get(scope)))??[];}
 async save(scope:string,files:PendingFile[]):Promise<void>{if(files.length)await this.transaction(store=>store.put(files,scope));else await this.transaction(store=>store.delete(scope));}
 async move(from:string,to:string):Promise<void>{const db=await this.open();await new Promise<void>((resolve,reject)=>{const tx=db.transaction('queues','readwrite'),store=tx.objectStore('queues'),get=store.get(from);get.onsuccess=()=>{if(get.result!==undefined){store.put(get.result,to);store.delete(from);}};tx.oncomplete=()=>resolve();tx.onerror=()=>reject(new Error('The ticket was created, but selected files could not be moved. Keep this page open and retry.'));tx.onabort=tx.onerror;});}
 async upload(scope:string,ticket:string,progress:(files:PendingFile[])=>void):Promise<number>{let files=await this.load(scope),count=0;progress(files);
  while(files.length){const item=files[0];try{
    if(item.version===undefined){item.version=Number((await this.api.get('/tickets/'+ticket)).data.version);await this.save(scope,files);}
    try{await this.api.upload('/tickets/'+ticket+'/attachments',item.file,item.classification,item.version,item.id);}
    catch(error){if(error instanceof HttpErrorResponse&&error.error?.meta?.error_code==='version_conflict'){item.version=Number((await this.api.get('/tickets/'+ticket)).data.version);await this.save(scope,files);await this.api.upload('/tickets/'+ticket+'/attachments',item.file,item.classification,item.version,item.id);}else throw error;}
    files=files.slice(1);await this.save(scope,files);count++;progress(files);
   }catch(error){item.error=error instanceof HttpErrorResponse?(error.error?.message??'Upload failed. Retry when connected.'):error instanceof Error?error.message:'Upload failed.';await this.save(scope,files);progress([...files]);throw error;}
  }return count;
 }
}
