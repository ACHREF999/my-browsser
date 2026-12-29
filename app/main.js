// Welcome to your browser!
//
// Stage 1: uncomment the code below, read it, then run `learncraft test`.
// The stage's instructions explain each part: run `learncraft read`.

//import net from 'node:net'
import {request,URL2Obj} from './http.js'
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

function resolveURL(baseURL,secondURL){
    const {host,port,path,hostAndPort,scheme} = URL2Obj(baseURL)
    // console.log({host,port,path,hostAndPort,scheme} )
    let resolvedURL =''
    if(secondURL.indexOf('://') > 0){
        resolvedURL = secondURL
    }else{
        if(secondURL.startsWith('//')){
            resolvedURL = scheme + secondURL
        }else {
            if(secondURL.startsWith('/')){
                resolvedURL = scheme+'//'+hostAndPort+secondURL
            }else{
                if(secondURL.startsWith('?')){
                    resolvedURL = baseURL + secondURL
                }else{
                    // we replace the last segment of the baseURL with the secondURL
                    if(path.length<=1){
                        resolvedURL = baseURL + '/' + secondURL
                    }else{

                        let segments = path.startsWith('/') ? path.slice(1).split('/') : path.split('/')
                        segments.pop()
                        segments = [...segments, ...secondURL.split('/')]
                        resolvedURL = scheme + '//' + hostAndPort + '/' + segments.join('/')
                    }
                }
            }
        }
    }


    return resolvedURL
}

const COMMANDS = ['fetch','resolve']

async function main() {
    const [command, args] = [process.argv[2] , process.argv.slice(3)];

    if (!COMMANDS.includes(command)) {
        console.error(`Unknown command: ${command}`);
        process.exit(1);
    }
    let flags = {}
    let url = null;
    let secondUrl = null
    for (let arg of args) {
        if(arg.startsWith('-')){
            flags[arg] = true
        }
        else{
            if(!url){
                url = arg
            }else{
                secondUrl = arg
            }
        }
    }

    if (!url){
        console.error(`No Url provided: ${command}`);
        process.exit(1);
    }

    if(command == 'resolve' && !secondUrl){
        console.error(`No second Url provided: ${command}`);
        process.exit(1);

    }
    // "http://localhost:4567/grape" -> host "localhost", port 4567, path "/grape"
    if(command== 'resolve'){
        const resolvedURL = resolveURL(url,secondUrl);
        console.log(resolvedURL);
        process.exit(0)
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


