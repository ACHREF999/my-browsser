// Welcome to your browser!
//
// Stage 1: uncomment the code below, read it, then run `learncraft test`.
// The stage's instructions explain each part: run `learncraft read`.

//import net from 'node:net'
import {request} from './http.js'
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

async function main() {
    const [command, args] = [process.argv[2] , process.argv.slice(3)];

    if (command !== "fetch") {
        console.error(`Unknown command: ${command}`);
        process.exit(1);
    }
    let flags = {}
    let url = null;
    for (let arg of args) {
        if(arg.startsWith('-')){
            flags[arg] = true
        }
        else{
            url = arg
        }
    }

    if (!url){
        console.error(`No Url provided: ${command}`);
        process.exit(1);
    }
    // "http://localhost:4567/grape" -> host "localhost", port 4567, path "/grape"

    let redirectRetries = 0;
    let currentUrl = url;
    let response = null;
    while(redirectRetries < MAX_REDIRECT_RETRIES){
        response = await request(currentUrl,null,browserName)
        const redirect = isRedirect(response)
        if( redirect ){
            redirectRetries += 1;
            currentUrl = getHeader(response,'Location')[0]
        }
        else{
            break;
        }
    }

    if(redirectRetries == MAX_REDIRECT_RETRIES){
        console.error('too many redirects');
        exit(1);
    }



    handleResponse(response,flags);

}

await main();


