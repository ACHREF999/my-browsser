import { COMMANDS } from "./CONFIG.js";
import { isURL } from "./url.js";

export const NON_BOOLEAN_ARGS = ['--width']

export function parseArgs(argv){
    const [command, args] = [argv[2] , argv.slice(3)];

    // if (!COMMANDS.includes(command)) {
    //     console.error(`Unknown command: ${command}`);
    //     process.exit(1);
    // }


    let flags = {}
    let url = null;
    let secondUrl = null;
    let nonBooleanArg = null;
    for (let arg of args) {
        if(nonBooleanArg){
            flags[nonBooleanArg] = arg;
            nonBooleanArg = null
            continue; 
        }
        if(arg.startsWith('-')){
            if(NON_BOOLEAN_ARGS.includes(arg)){
                nonBooleanArg = arg;
                continue
            }
            flags[arg] = true;
        }
        else{
            if(!url){
                url = arg
            }else{
                secondUrl = arg
            }
        }
    }

    // if (!url){
    //     console.error(`No Url provided: ${command}`);
    //     process.exit(1);
    // }

    if(command == 'resolve' && !secondUrl){
        console.error(`No second Url provided: ${command}`);
        process.exit(1);

    }
    // "http://localhost:4567/grape" -> host "localhost", port 4567, path "/grape"
    

    if(command && isURL(command)){
        return {
            command:null,flags,url:command,secondUrl
        }
    }
    

    return {command,flags,url,secondUrl}

}