import { COMMANDS } from "./CONFIG.js";


export function parseArgs(argv){
    const [command, args] = [argv[2] , argv.slice(3)];

    // if (!COMMANDS.includes(command)) {
    //     console.error(`Unknown command: ${command}`);
    //     process.exit(1);
    // }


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

    // if (!url){
    //     console.error(`No Url provided: ${command}`);
    //     process.exit(1);
    // }

    if(command == 'resolve' && !secondUrl){
        console.error(`No second Url provided: ${command}`);
        process.exit(1);

    }
    // "http://localhost:4567/grape" -> host "localhost", port 4567, path "/grape"
    

    return {command,flags,url,secondUrl}

}