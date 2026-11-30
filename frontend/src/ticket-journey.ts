import {BalancedGrid} from './balanced-grid';
import {Component,Input,OnChanges,HostListener,Output,EventEmitter} from '@angular/core';
import {CommonModule} from '@angular/common';
import {Flowchart} from './flowchart';
import {Info} from './help';

@Component({selector:'app-ticket-journey',standalone:true,imports:[CommonModule,Flowchart,Info,BalancedGrid],template:`
<section class="panel ticket-journey" aria-label="Workflow journey">
 <div class="panel-heading"><h2>Workflow journey</h2><app-info *ngIf="help" heading="Workflow journey" text="Select a stage to inspect its owner, dates, deadline and outcome. Active work stays in the compact overview; expand the history or full route when needed. Parallel paths are separate responsibilities."></app-info><span class="badge">{{steps.length}} recorded</span></div>
 <div class="journey-summary" *ngIf="steps.length"><span><i class="bi" [class.bi-hourglass-split]="active.length" [class.bi-check-circle]="!active.length" aria-hidden="true"></i><strong>{{active.length?active.length===1?'Current stage':'Current stages':'No active stages'}}</strong></span><span class="journey-current">{{currentLabel}}</span><span class="muted small" *ngIf="view==='recorded'&&visible.length<steps.length">Showing {{visible.length}} of {{steps.length}}</span></div>
 <div class="journey-view" role="group" aria-label="Journey view" *ngIf="flow?.nodes?.length"><button type="button" class="compact" [class.active]="view==='recorded'" [attr.aria-pressed]="view==='recorded'" (click)="view='recorded'">Recorded stages <span class="badge">{{steps.length}}</span></button><button type="button" class="compact" [class.active]="view==='route'" [attr.aria-pressed]="view==='route'" (click)="view='route'">Full route <span class="badge">{{flow.nodes.length}}</span></button></div>
 <ng-container *ngIf="view==='recorded'">
 <div class="empty small" *ngIf="!steps.length">This ticket is in manual department triage.</div>
 <ol class="journey-grid" [balancedGrid]="visible.length" aria-label="Recorded workflow stages">
  <li *ngFor="let step of visible;trackBy:track" [class.journey-branch]="step.context?.length">
   <button type="button" class="journey-stage" [attr.data-status]="state(step)" [class.selected]="selected===step.id" [attr.title]="step.label" [attr.aria-expanded]="selected===step.id" aria-controls="journey-stage-details" (click)="selected=selected===step.id?'':step.id">
    <span class="journey-sequence">Stage {{steps.indexOf(step)+1}}</span><span class="journey-stage-top"><i [class]="'bi bi-'+icon(step)" aria-hidden="true"></i><strong>{{step.label}}</strong></span>
    <span class="journey-stage-bottom"><span class="journey-state">{{label(state(step))}}</span><small *ngIf="step.context?.length">Parallel branch</small></span>
    <small class="journey-owner" [attr.title]="step.claimant??step.position_title"><i class="bi bi-person-circle" aria-hidden="true" *ngIf="step.task_id"></i> {{step.claimant??(step.task_id?'Not assigned yet':'Automatic step')}}</small><small class="journey-role" *ngIf="step.position_title" [attr.title]="step.position_title">{{step.position_title}}</small><small class="journey-deadline" *ngIf="step.task_due_at"><i class="bi bi-alarm" aria-hidden="true"></i> Due {{shortDate(step.task_due_at)}}</small>
   </button>
  </li>
 </ol>
 <button type="button" class="link compact" *ngIf="steps.length>limit" (click)="expanded=!expanded;selected=''">{{expanded?'Show compact overview':'Show all '+steps.length+' recorded stages'}}<i class="bi" [class.bi-chevron-up]="expanded" [class.bi-chevron-down]="!expanded" aria-hidden="true"></i></button>
 <section *ngIf="chosen as step" id="journey-stage-details" class="journey-inspector" aria-label="Selected stage details">
  <div class="journey-inspector-heading"><h3>{{step.label}}</h3><button type="button" class="icon-button" aria-label="Close stage details" title="Close stage details" (click)="selected=''"><i class="bi bi-x-lg" aria-hidden="true"></i></button></div>
  <dl class="journey-facts"><div *ngFor="let fact of facts(step)"><dt>{{fact[0]}}</dt><dd>{{fact[1]}}</dd></div></dl>
 </section>
 </ng-container><div class="journey-full-route" *ngIf="view==='route'&&flow?.nodes?.length"><app-flowchart [nodes]="flow.nodes" [edges]="flow.edges" [readonly]="true" [timezone]="timezone" [busy]="busy" (act)="act.emit($event)"></app-flowchart></div>
</section>`})
export class TicketJourney implements OnChanges {
 @Input() steps:any[]=[];@Input() flow:any=null;@Input() timezone='Africa/Harare';@Input() help=true;@Input() ticketId='';@Input() busy=false;@Output() act=new EventEmitter<any>();
 selected='';expanded=false;view='recorded';limit=innerWidth<=600?4:8;
 @HostListener('window:resize') resize(){this.limit=innerWidth<=600?4:8;}
 ngOnChanges(changes:any){if(changes.ticketId){this.selected='';this.expanded=false;this.view='recorded';}if(!this.flow?.nodes?.length)this.view='recorded';if(this.selected&&!this.steps.some(s=>s.id===this.selected))this.selected='';}
 track(_:number,step:any){return step.id;}
 state(step:any):string{return step.task_status??step.status;}
 get active():any[]{return this.steps.filter(s=>['active','waiting'].includes(s.status));}
 get currentLabel():string{const active=this.active;return active.length?active.slice(0,2).map(s=>s.label).join(' / ')+(active.length>2?' + '+(active.length-2)+' more':''):'The recorded work has finished or been cancelled.';}
 get visible():any[]{if(this.expanded||this.steps.length<=this.limit)return this.steps;const active=this.active.slice(0,this.limit);const ids=new Set(active.map(s=>s.id));for(const step of [...this.steps].reverse()){if(ids.size>=this.limit)break;ids.add(step.id);}return this.steps.filter(s=>ids.has(s.id));}
 get chosen():any{return this.steps.find(s=>s.id===this.selected);}
 icon(step:any):string{const state=this.state(step);return state==='completed'?'check-circle-fill':state==='rejected'?'x-circle':state==='cancelled'?'slash-circle':state==='waiting'?'clock':state==='claimed'||state==='in_progress'?'record-circle':'circle';}
 label(value:string):string{return value.replaceAll('_',' ').replace(/^\w/,c=>c.toUpperCase());}
 shortDate(value:string):string{try{return new Intl.DateTimeFormat('en-ZW',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit',timeZone:this.timezone}).format(new Date(value));}catch{return value;}}
 date(value:any):string{if(!value)return 'Not recorded';try{return new Intl.DateTimeFormat('en-ZW',{dateStyle:'medium',timeStyle:'short',timeZone:this.timezone}).format(new Date(value));}catch{return String(value);}}
 facts(step:any):string[][]{return[['Department',step.department_name??'Automatic step'],['Position',step.position_title??'Not assigned'],['Claimant',step.claimant??'Unclaimed'],['Started',this.date(step.started_at)],['Completed',this.date(step.completed_at)],['SLA deadline',this.date(step.task_due_at??step.due_at)],['Outcome',step.outcome?this.label(step.outcome):'Pending'],['Path',step.context?.length?'Parallel branch':'Main route']];}
}
