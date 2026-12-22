// Welcome to your browser!
//
// Stage 1: uncomment the code below, read it, then run `learncraft test`.
// The stage's instructions explain each part: run `learncraft read`.

const net = require("node:net");


function parseHead(head){

    statusLine = head.slice(0,head.indexOf('\r\n'))
    headers = head.slice(head.indexOf('\r\n')+'\r\n'.length)

    headers = headers.split('\r\n')


    headersArrayDict = []

    for (header of headers){
        headerKey = header.slice(0,header.indexOf(':'))
        headerValue = header.slice(header.indexOf(':')+1)
        headersArrayDict.push([headerKey,headerValue]);

    }

    return {
        'statusLine':statusLine,
        'headers':headersArrayDict
    }

}



const browserName = 'myBrowsser'

function main() {
    const [command, args] = [process.argv[2] , process.argv.slice(3)];
    // console.log('aoisjdoi')
    // console.log(args)
    // console.log(command)
    if (command !== "fetch") {
        console.error(`Unknown command: ${command}`);
        process.exit(1);
    }
    flags = {}
    // console.log(args.length)
    for (let arg of args) {
        // console.log(arg)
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
    // console.log(url)
    // "http://localhost:4567/grape" -> host "localhost", port 4567, path "/grape"
    const rest = url.slice("http://".length);
    const slash = rest.indexOf("/");
    const hostAndPort = slash === -1 ? rest : rest.slice(0, slash);
    const path = slash === -1 ? "/" : rest.slice(slash);
    const [host, port = "80"] = hostAndPort.split(":");

    const socket = net.createConnection({ host, port: Number(port) }, () => {
        socket.write(`GET ${path} HTTP/1.0\r\n` + `Host: ${hostAndPort}\r\n` + `User-Agent: ${browserName}\r\n` + `\r\n`);
    });
    let chunks = []
    // For now, print everything the server sends back.
    socket.on("data", (chunk) => {
        chunks.push(chunk)
    
    });

    socket.on('end',()=>{
        const httpResponse = Buffer.concat(chunks).toString()
        const bodySep = '\r\n\r\n'

        
        const [head,body] = [httpResponse.slice(0,httpResponse.indexOf(bodySep)),httpResponse.slice(httpResponse.indexOf(bodySep)+bodySep.length)]
        headObj = parseHead(head)
        if(flags['-i']){
            console.log(headObj.statusLine)
            for(const [key,value] of headObj.headers){
                console.log(`${key.toLowerCase()}: ${value.trim()}`)
            }
            console.log('')
        }
        
        console.log(body)
    })

    chunks = []
}

main();
