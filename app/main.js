// Welcome to your browser!
//
// Stage 1: uncomment the code below, read it, then run `learncraft test`.
// The stage's instructions explain each part: run `learncraft read`.

//import net from 'node:net'
import {request} from './http.js'
//const {request} = require('./http');



const browserName = 'myBrowsser'
const bodySep = '\r\n\r\n'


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


    const response = await request(url,null,browserName)

    function handleResponse(response){
        
        if(flags['-i']){
            console.log(response.statusLine)
            for(const [key,value] of response.headers){
                console.log(`${key.toLowerCase()}: ${value.trim()}`)
            }
            console.log('')
        }
        
        console.log(response.body.toString())
    }

    handleResponse(response);

}

await main();


