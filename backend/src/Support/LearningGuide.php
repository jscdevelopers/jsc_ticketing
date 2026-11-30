<?php
declare(strict_types=1);
namespace App\Support;
use App\Http\ApiException;
use App\Security\IntakeAccess;
use App\Security\TicketScope;
use PDO;

final class LearningGuide
{
    public function __construct(private PDO$db){}
    public static function enabled():bool{return in_array(getenv('APP_ENV'),['development','offline','test'],true)&&getenv('ALLOW_DEMO_INTEGRATIONS')==='true';}
    private function requireLocal():void{if(!self::enabled())throw new ApiException(404,'guide_unavailable','Local test scenarios are unavailable in this environment.');}
    public static function catalog():array
    {
        $step=static fn(string$role,string$action,string$expected)=>['role'=>$role,'action'=>$action,'expected'=>$expected];
        $report=$step('Requester','Create a fresh request from this scenario; select your current posting and submit.','One new reference is created. Station IT work is automatically assigned at the reporting station.');
        $station=$step('Assigned station IT officer','Open My actions or the ticket reference. Inspect the named owner. Use Escalate with the investigation findings.','The station task finishes and an offered provincial task appears.');
        $province=$step('Principal IT Officer for the origin province','Start working on this ticket, then escalate to Principal help desk if unresolved.','The issue is offered to the principal help-desk team, with both escalation reasons in history.');
        $desk=$step('Principal help desk','Start working on this ticket, then choose Route to specialist.','The reported issue category selects one specialist, or reaches manual dispatch for Other.');
        $rows=[];
        $add=static function(string$id,string$title,string$summary,string$category,string$area,array$steps,?int$worked=null)use(&$rows):void{$it=$category==='COMPUTER_FAULT';$rows[]=['id'=>$id,'title'=>$title,'summary'=>$summary,'family'=>$it?'IT support':'Other services','category_code'=>$category,'priority'=>'normal','fields'=>$it?['asset_tag'=>'JSC-TEST-'.strtoupper(substr($id,0,14)),'issue_area'=>$area]:['service_reference'=>'JSC-TEST-'.strtoupper(substr($id,0,16))],'subject'=>$title,'description'=>$summary.' Record the impact, checks performed and requested outcome. Local sample with no real court case or personal data.','steps'=>$steps,'worked_key'=>$worked===null?null:'it-example-'.$worked];};
        $add('station-repair','Computer will not switch on','Test the ordinary station repair without escalation.','COMPUTER_FAULT','hardware_specialist',[$report,$step('Assigned station IT officer','Resolve issue; record the checks, repair and requester feedback.','The ticket closes directly. Provincial and specialist stages stay Not reached.')],0);
        $add('province-support','Computer repeatedly shuts down','Test a station fault requiring provincial assistance.','COMPUTER_FAULT','hardware_specialist',[$report,$station,$step('Same-province Principal IT Officer','Start working on this ticket, investigate and resolve the issue.','The ticket closes at province level. A principal from a different province cannot take over.')],1);
        $add('help-desk-triage','Court network service unavailable','Test escalation from station to province and then the help desk.','COMPUTER_FAULT','systems_engineer',[$report,$station,$province,$desk,$step('Systems Engineer','Claim the specialist task, restore the service and resolve.','The complete route and named ownership remain in the journey.')],2);
        foreach(['systems_engineer'=>['Server operating system service failure','Systems Engineer',3],'systems_analyst'=>['Staff application sign-in failure','Systems Analyst',4],'hardware_specialist'=>['Workstation screen remains blank','Hardware Specialist',5],'database_specialist'=>['Court application cannot reach its database','Database Specialist',6]]as$area=>[$title,$role,$worked])$add('specialist-'.$area,$title,'Exercise the '.$role.' category path from a fresh station report.','COMPUTER_FAULT',$area,[$report,$station,$province,$desk,$step($role.' (it.'.$area.')','Start working on the specialist task and Resolve issue with the result.','Only the matching specialist route is entered; other specialist stages remain Not reached.')],$worked);
        $add('unmatched-dispatch','Computer fault needs specialist assessment','Test the Other category and a deliberate help-desk destination.','COMPUTER_FAULT','other',[$report,$station,$province,$desk,$step('Principal help desk','Claim the manual-dispatch task, then Send to Hardware Specialist or another approved specialist.','No repair-completion or default-to-closure action is available at dispatch.'),$step('Selected specialist','Claim the new task and resolve the issue.','The chosen destination, reason and result are recorded.')],7);
        $add('senior-intervention','Urgent computer fault needs senior intervention','Test early takeover while station work is already claimed.','COMPUTER_FAULT','hardware_specialist',[$report,$step('Head/deputy IT or an eligible specialist; same-province principal','Open the active station stage and Take responsibility for this ticket. Give a reason.','The current owner changes. The former claimant cannot resolve it using an old screen.'),$step('New claimant','Resolve or escalate using the same published route.','One takeover event and the prior claimant are retained in history.')]);
        $add('secretary-review','Review a completed workstation restoration','Test executive visibility and directed commentary at any stage.','COMPUTER_FAULT','hardware_specialist',[$report,$step('Secretary or Deputy Secretary','Open the reference, review Full route and Analytics, then add an update directed to an authorized IT officer.','National read, sensitive clearance and analytics are explicitly granted. Selecting a recipient never grants access.'),$step('Station owner and Secretary','Resolve the issue as the station owner. Return as Secretary and comment after closure.','The Secretary can continue the discussion without claiming a repair task.')],8);
        foreach(JscSamples::dataset()['categories']as[$code,$name,$department]){
            $title=match($code){'ICT_EQUIPMENT'=>'Registry printer cannot print','HR_LEAVE'=>'Confirm annual leave balance','FINANCE_PAYMENT'=>'Check approved travel reimbursement','PROCUREMENT_REQUEST'=>'Request replacement registry equipment','FACILITIES'=>'Repair a courtroom lighting fault','LEGAL_REVIEW'=>'Review an administrative service agreement','TRAINING_REQUEST'=>'Request application training','SHERIFF_SERVICE'=>'Clarify sheriff service administration',default=>'Request court access support'};
            $add('service-'.strtolower($department),$title,'Create a '.$name.' request and inspect its responsible service team.',$code,'',[$step('Requester','Create a fresh request, choose your current posting and complete the service reference.','The request starts its published departmental service workflow.'),$step('Eligible '.strtolower($department).' officer (officer.'.strtolower($department).')','Open the offered work, Claim it, then Complete with an outcome.','The request closes; unrelated departments receive no claim authority.'),$step('Requester / authorized oversight','Inspect comments, files, named ownership and history.','Current access and classification checks still apply. This service uses its configured workflow, not the IT escalation chain.')]);
        }
        return$rows;
    }
    public function overview(string$actor):array
    {
        $this->requireLocal();$canCreate=true;try{IntakeAccess::requirePermission($this->db,$actor);}catch(ApiException){$canCreate=false;}
        return['can_create'=>$canCreate,'installed'=>(bool)Sql::run($this->db,"SELECT 1 FROM sample_installations WHERE code='it-routing-v1'")->fetchColumn(),'credential_locations'=>['secrets/offline/it_passwords.json','secrets/development/it_passwords.json','secrets/<environment>/jsc_passwords.json'],
            'structure'=>[
                ['title'=>'Report from any department','scope'=>'Requester’s active station posting','accounts'=>['registry.harare'],'rule'=>'Any authorized staff member can report a fault. The origin station and province are captured on submission.'],
                ['title'=>'Station IT officers','scope'=>'Origin station','accounts'=>['it.officer.<station code>','ict.harare'],'rule'=>'Automatic assignment chooses one eligible primary officer. Several officers can belong to the same stage.'],
                ['title'=>'Principal IT Officer','scope'=>'Origin province','accounts'=>['it.principal.<province>'],'rule'=>'Station staff escalate unresolved work here. The same-province principal may also take over lower-stage work.'],
                ['title'=>'Principal help desk','scope'=>'IT department','accounts'=>['it.helpdesk'],'rule'=>'Receives escalations from principals, routes known issue categories and manually directs unmatched issues.'],
                ['title'=>'Specialists','scope'=>'IT department','accounts'=>['it.systems_engineer','it.systems_analyst','it.hardware_specialist','it.database_specialist'],'rule'=>'Systems Engineer, Systems Analyst, Hardware Specialist and Database Specialist handle their matching issue areas. Published intervention groups also permit early assistance.'],
                ['title'=>'Head and deputy of IT','scope'=>'IT department','accounts'=>['it.head','it.deputy'],'rule'=>'Can take over lower-stage work and view department analytics. Hierarchy alone does not grant access.'],
                ['title'=>'Secretary and Deputy Secretary','scope'=>'Explicit national oversight','accounts'=>['secretary','deputy.secretary'],'rule'=>'Can inspect all authorized activity, view comprehensive analytics and comment during work or after closure. They do not need to claim an IT repair.']
            ]];
    }
    public function listing(string$actor,array$query):array
    {
        $this->requireLocal();if(array_diff(array_keys($query),['q','after','family'])||array_filter($query,static fn($v)=>!is_string($v))||strlen($query['q']??'')>200||!in_array($query['family']??'',['','IT support','Other services'],true)||isset($query['after'])&&!preg_match('/^[a-z0-9_-]{1,80}$/D',$query['after']))throw new ApiException(422,'invalid_filter','Use a scenario search, service family and valid cursor.');
        $rows=array_values(array_filter(self::catalog(),static fn($row)=>($query['q']??'')===''||stripos($row['title'].' '.$row['summary'].' '.$row['category_code'],$query['q'])!==false));
        if(($query['family']??'')!=='')$rows=array_values(array_filter($rows,static fn($row)=>$row['family']===$query['family']));usort($rows,static fn($a,$b)=>strcmp($a['id'],$b['id']));
        if(isset($query['after']))$rows=array_values(array_filter($rows,static fn($row)=>strcmp($row['id'],$query['after'])>0));$more=count($rows)>10;$rows=array_slice($rows,0,10);$last=end($rows);
        foreach($rows as&$row){$category=Sql::run($this->db,"SELECT c.id,c.name FROM categories c JOIN workflow_templates w ON w.category_id=c.id JOIN workflow_versions v ON v.id=w.active_version_id AND v.status='published' WHERE c.code=? AND c.active ORDER BY c.id LIMIT 1",[$row['category_code']])->fetch();$row['category_id']=$category['id']??null;$row['category_name']=$category['name']??$row['category_code'];$row['examples']=$this->examples($actor,$row);unset($row['worked_key']);}unset($row);
        return['data'=>$rows,'meta'=>['next_after'=>$more?$last['id']:null]];
    }
    private function examples(string$actor,array$scenario):array
    {
        return Sql::run($this->db,"SELECT t.id,t.reference,t.subject,t.status,s.name AS station_name,p.name AS province_name FROM tickets t LEFT JOIN stations s ON s.id=t.origin_station_id LEFT JOIN provinces p ON p.id=t.origin_province_id WHERE ".TicketScope::predicate()." AND EXISTS(SELECT 1 FROM idempotency_requests ir WHERE ir.operation='ticket.submit' AND ir.response->>'id'=t.id::text AND (ir.request_key=:fresh OR ir.request_key=:worked)) ORDER BY t.created_at LIMIT 2",['actor'=>$actor,'fresh'=>'learning-sample-v1:'.$scenario['id'],'worked'=>$scenario['worked_key']??'no-worked-example'])->fetchAll();
    }
}
