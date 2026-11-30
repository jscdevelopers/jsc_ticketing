<?php
declare(strict_types=1);
require dirname(__DIR__).'/bootstrap/autoload.php';
try{echo json_encode((new App\Support\LearningSamples(App\Config\Database::connection()))->install(),JSON_PRETTY_PRINT|JSON_THROW_ON_ERROR).PHP_EOL;}
catch(Throwable$error){fwrite(STDERR,'Learning request setup failed ('.$error::class.'). '.($error instanceof InvalidArgumentException?$error->getMessage():'Review the local installation and available requester postings.').PHP_EOL);exit(1);}
