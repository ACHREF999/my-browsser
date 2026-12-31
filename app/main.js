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




const COMMANDS = ['fetch','resolve']

async function main() {
    const {command,flags,url,secondUrl} = parseArgs(process.argv)

    if(command== 'resolve'){
        const resolvedURL = resolve(url,secondUrl);
        console.log(resolvedURL);
        process.exit(0)
    }

    const response = await load(url)



    handleResponse(response,flags);

}

await main();


