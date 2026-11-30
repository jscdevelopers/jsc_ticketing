export const PAGE_PATHS:Record<string,string>={dashboard:'/overview',tickets:'/tickets',tasks:'/my-actions',shared:'/shared',queues:'/work-queues',sla:'/sla',workflows:'/workflows',learning:'/test-scenarios',analytics:'/analytics',reports:'/reports',directory:'/administration',notifications:'/notifications',preferences:'/preferences'};
export const ROUTE_RESOURCES=['court-levels','provinces','stations','departments','positions','users','assignments','categories','user-roles','scope-grants','roles','permissions','audit'];
export interface WorkspaceRoute {page:string;id?:string;resource?:string;query:Record<string,string>;}
export const UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
export function readWorkspaceRoute():WorkspaceRoute {const path=location.pathname.replace(/\/$/,'')||'/',query:Record<string,string>={};new URLSearchParams(location.search).forEach((value,key)=>query[key]=value);
 if(path==='/')return{page:'dashboard',query};const ticket=path.match(/^\/tickets\/([^/]+)$/);if(ticket&&UUID.test(ticket[1]))return{page:'detail',id:ticket[1],query};
 const resource=path.match(/^\/administration\/([^/]+)$/);if(resource&&ROUTE_RESOURCES.includes(resource[1]))return{page:'directory',resource:resource[1],query};
 return{page:Object.keys(PAGE_PATHS).find(key=>PAGE_PATHS[key]===path)??'not-found',query};
}
export function workspaceUrl(page:string,query:Record<string,string>={},id?:string,resource?:string):string {const path=page==='detail'||page==='summary'?'/tickets/'+id:page==='directory'?'/administration/'+(resource??'provinces'):PAGE_PATHS[page]??location.pathname;const params=new URLSearchParams(Object.entries(query).filter(([,value])=>value!==''&&value!==undefined).sort(([a],[b])=>a.localeCompare(b)));return path+(params.size?'?'+params:'');}
