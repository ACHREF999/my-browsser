// Welcome to your browser!
//
// Stage 1: uncomment the code below, read it, then run `learncraft test`.
// The stage's instructions explain each part: run `learncraft read`.

//import net from 'node:net'
import { parseArgs } from './cli.js';
import {request} from './http.js'
import { resolveURL,URL2Obj, URL_TYPE } from './url.js';
import { readFile } from 'node:fs/promises';

//const {request} = require('./http');



const browserName = 'myBrowsser'
const bodySep = '\r\n\r\n'
const MAX_REDIRECT_RETRIES = 10;



function handleResponse(response,flags){
    
    if(flags['-i']){
        console.log(response.statusLine)
        for(const [key,value] of response.headers){
            console.log(`${key.toLowerCase()}: ${value.trim()}`)
        }
        console.log('')
    }
    
    console.log(response.body.toString())
}


function isRedirect(response) {
    let location = null;
    for (let [key,value] of response.headers){
        if(key.toLowerCase().trim() == 'location'){
            location = value.trim().toLowerCase();
            break;
        }
    }
    return (((response.status - (response.status%100) )/ 100) === 3) && (location !== null)
}


function getHeader(response,_key){
    let result = [];
    for (let [key,value] of response.headers){
        if(key.toLowerCase().trim() == _key.toLowerCase().trim()){
            result.push( value.trim().toLowerCase() );
            
        }
    }

    return result


}



const COMMANDS = ['fetch','resolve']

async function main() {
    const {command,flags,url,secondUrl} = parseArgs(process.argv)

    if(command== 'resolve'){
        const resolvedURL = resolveURL(url,secondUrl);
        console.log(resolvedURL);
        process.exit(0)
    }

    const urlOBJ = URL2Obj(url);
    if(urlOBJ.type == URL_TYPE.FILE){
        const content = await readFile(urlOBJ.path,'utf-8');
        console.log(content)
        return
    }
    if(urlOBJ.type == URL_TYPE.DATA){
        const {scheme, mediaType,encoding,data} = urlOBJ
        let content ;
        if(encoding){
            content = Buffer.from(data,'base64').toString()

        }else{
            content = decodeURIComponent(data)
        }

        console.log(content)
        return
    }

    let redirectRetries = 0;
    let currentUrl = url;
    let response = null;
    while(redirectRetries < MAX_REDIRECT_RETRIES){
        response = await request(currentUrl,null,browserName)
        const redirect = isRedirect(response)
        if( redirect ){
            redirectRetries += 1;
            currentUrl = getHeader(response,'Location')[0]
            currentUrl = resolveURL(url,currentUrl)
            
        }
        else{
            break;
        }
    }

    if(redirectRetries == MAX_REDIRECT_RETRIES){
        console.error('too many redirects');
        process.exit(1);
    }



    handleResponse(response,flags);

}

await main();


