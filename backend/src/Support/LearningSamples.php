<?php
declare(strict_types=1);
namespace App\Support;
use App\Tickets\TicketSubmission;
use PDO;

final class LearningSamples
{
    public function __construct(private PDO$db){}
    public function install():array
    {
        if(!LearningGuide::enabled())throw new \InvalidArgumentException('Learning requests require an enabled local environment.');
        if(!Sql::run($this->db,"SELECT 1 FROM sample_installations WHERE code='it-routing-v1'")->fetchColumn())throw new \InvalidArgumentException('Install the JSC structure and IT workflow first.');
        $this->db->query('SELECT pg_advisory_lock(741903224)');try{$created=0;$retained=0;
            foreach(LearningGuide::catalog()as$scenario){$key='learning-sample-v1:'.$scenario['id'];if(Sql::run($this->db,"SELECT 1 FROM idempotency_requests WHERE operation='ticket.submit' AND request_key=? AND response IS NOT NULL",[$key])->fetchColumn()){$retained++;continue;}
                $category=Sql::run($this->db,'SELECT id FROM categories WHERE code=? AND active',[$scenario['category_code']])->fetchColumn();if(!$category)throw new \InvalidArgumentException('A scenario category is unavailable: '.$scenario['category_code']);
                $requester=Sql::run($this->db,"SELECT u.id,a.id AS assignment_id FROM user_credentials c JOIN app_users u ON u.id=c.user_id JOIN staff_assignments a ON a.user_id=u.id JOIN stations st ON st.id=a.station_id JOIN positions p ON p.id=a.position_id JOIN departments d ON d.id=a.department_id WHERE c.username LIKE 'registry.%' AND u.active AND st.active AND p.active AND d.active AND a.begins_at<=now() AND (a.ends_at IS NULL OR a.ends_at>now()) AND (SELECT count(*) FROM tickets t WHERE t.requester_id=u.id AND t.created_at>now()-interval '1 hour')<10 ORDER BY (SELECT count(*) FROM tickets t WHERE t.requester_id=u.id AND t.created_at>now()-interval '1 hour'),u.id LIMIT 1")->fetch();if(!$requester)throw new \InvalidArgumentException('No current local requester is below the hourly submission limit.');
                (new TicketSubmission($this->db))->submit($requester['id'],['assignment_id'=>$requester['assignment_id'],'category_id'=>$category,'subject'=>$scenario['subject'],'description'=>$scenario['description'],'priority'=>$scenario['priority'],'fields'=>$scenario['fields']],$key,'learning-samples');$created++;
            }
            Sql::run($this->db,"INSERT INTO sample_installations(code,summary) VALUES ('learning-samples-v1',CAST(? AS jsonb)) ON CONFLICT(code) DO NOTHING",[json_encode(['scenarios'=>count(LearningGuide::catalog())],JSON_THROW_ON_ERROR)]);
            return['created'=>$created,'retained'=>$retained,'total'=>count(LearningGuide::catalog())];
        }finally{$this->db->query('SELECT pg_advisory_unlock(741903224)');}
    }
}
