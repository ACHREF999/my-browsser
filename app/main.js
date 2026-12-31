// Welcome to your browser!
//
// Stage 1: uncomment the code below, read it, then run `learncraft test`.
// The stage's instructions explain each part: run `learncraft read`.

//import net from 'node:net'
import { parseArgs } from './cli.js';
import {request} from './http.js'
import { load } from './load.js';
import { resolve,URL2Obj, URL_TYPE } from './url.js';

//const {request} = require('./http');



const bodySep = '\r\n\r\n'




function handleFetch(response,flags){
    
    if(flags['-i']){
        console.log(response.statusLine)
        for(const [key,value] of response.headers){
            console.log(`${key.toLowerCase()}: ${value.trim()}`)
        }
        console.log('')
    }
    
    console.log(response.body.toString())
}





async function main() {
    const {command,flags,url,secondUrl} = parseArgs(process.argv)

    if(command== 'resolve'){
        const resolvedURL = resolve(url,secondUrl);
        console.log(resolvedURL);
        process.exit(0)
    }

    if(command == 'fetch'){
        const response = await load(url)
        handleFetch(response,flags);
        process.exit(0)
    }

    if(command == 'text'){
        const response = await load(url)
        const bodyText  = response.body.toString('utf8')
        let isTag = false;
        let finalText = ''
        for (let char of bodyText){
            if(char =='<'){
                isTag = true;
                continue;
            }
            if(char == '>'){
                isTag = false;
                continue;
            }
            if(isTag){
                continue;
            }
            finalText += char;

        }

        console.log(finalText)
    }





}

await main();


