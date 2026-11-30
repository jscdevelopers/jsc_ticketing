<?php
declare(strict_types=1);
namespace App\Tickets;
use App\Http\ApiException;

/** Content validation before private quarantine; never extracts or renders a document. */
final class AttachmentFile
{
    public static function validate(string$path,string$name):string
    {
        $extension=strtolower(pathinfo($name,PATHINFO_EXTENSION));$mime=(new \finfo(FILEINFO_MIME_TYPE))->file($path);
        $office=['docx'=>['word/document.xml','application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml','application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
            'xlsx'=>['xl/workbook.xml','application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml','application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'],
            'pptx'=>['ppt/presentation.xml','application/vnd.openxmlformats-officedocument.presentationml.presentation.main+xml','application/vnd.openxmlformats-officedocument.presentationml.presentation']];
        if(isset($office[$extension])){self::office($path,$office[$extension]);return$office[$extension][2];}
        $types=['pdf'=>['application/pdf'],'png'=>['image/png'],'jpg'=>['image/jpeg'],'jpeg'=>['image/jpeg'],'webp'=>['image/webp'],'txt'=>['text/plain'],'csv'=>['text/plain','text/csv']];
        if(!isset($types[$extension])||!in_array($mime,$types[$extension],true))throw new ApiException(422,'file_type_rejected','Use PDF, DOCX, XLSX, PPTX, PNG, JPEG, WebP, UTF-8 text or CSV. Older Office, macro-enabled documents and HEIC are unsupported.');
        if(in_array($extension,['png','jpg','jpeg','webp'],true)){$image=@getimagesize($path);if(!$image||$image[0]*$image[1]>40000000)throw new ApiException(422,'invalid_image','Image structure or dimensions are invalid.');}
        if(in_array($extension,['txt','csv'],true)){$bytes=file_get_contents($path);if($bytes===false||str_contains($bytes,"\0")||!preg_match('//u',$bytes))throw new ApiException(422,'invalid_text','Text files must contain valid UTF-8 without null bytes.');}
        if($extension==='pdf'){$size=filesize($path);$stream=fopen($path,'rb');$header=fread($stream,16);fseek($stream,max(0,$size-2048));$tail=stream_get_contents($stream);fclose($stream);if(!str_starts_with($header,'%PDF-')||!str_contains($tail,'%%EOF'))throw new ApiException(422,'invalid_pdf','PDF structure is invalid.');}
        return$mime;
    }
    private static function office(string$path,array$kind):void
    {
        if(!class_exists(\ZipArchive::class))throw new ApiException(503,'document_validation_unavailable','Office document validation is unavailable.');
        $zip=new \ZipArchive();if($zip->open($path,\ZipArchive::RDONLY|\ZipArchive::CHECKCONS)!==true)throw new ApiException(422,'invalid_document','Office document structure is invalid.');
        try{
            if($zip->numFiles<3||$zip->numFiles>2000)self::reject();$total=0;$names=[];
            for($i=0;$i<$zip->numFiles;$i++){$entry=$zip->statIndex($i);if(!$entry)self::reject();$name=$entry['name'];$lower=strtolower($name);$total+=$entry['size'];
                if(isset($names[$lower])||str_contains($name,'\\')||str_starts_with($name,'/')||preg_match('~(^|/)\.\.(/|$)|[\x00-\x1f]|vbaproject|/embeddings/|\.(exe|dll|js|vbs|scr|hta|bat|cmd|com|ps1)$~i',$name)||($entry['encryption_method']??0)!==0||$entry['size']>20*1024*1024||$total>50*1024*1024||$entry['size']>max(1,$entry['comp_size'])*500)self::reject();$names[$lower]=true;
            }
            $main=$zip->statName($kind[0]);$types=$zip->statName('[Content_Types].xml');if(!$main||!$main['size']||!$types||$types['size']>262144||!$zip->statName('_rels/.rels'))self::reject();
            $xml=$zip->getFromName('[Content_Types].xml');if($xml===false||preg_match('/<!DOCTYPE|<!ENTITY|macroEnabled|vbaProject/i',$xml))self::reject();
            $old=libxml_use_internal_errors(true);try{$document=new \DOMDocument();if(!$document->loadXML($xml,LIBXML_NONET))self::reject();$match=false;foreach($document->getElementsByTagNameNS('http://schemas.openxmlformats.org/package/2006/content-types','Override')as$node)if($node->getAttribute('PartName')==='/'.$kind[0]&&$node->getAttribute('ContentType')===$kind[1])$match=true;if(!$match)self::reject();}finally{libxml_clear_errors();libxml_use_internal_errors($old);}
        }finally{$zip->close();}
    }
    private static function reject():never{throw new ApiException(422,'invalid_document','Use a valid, unencrypted Office document without macros or embedded programs. Document expansion must stay within the supported limits.');}
}
