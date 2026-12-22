// Welcome to your browser!
//
// Stage 1: uncomment the code below, read it, then run `learncraft test`.
// The stage's instructions explain each part: run `learncraft read`.

const net = require("node:net");

function main() {
    const [command, url] = process.argv.slice(2);
    if (command !== "fetch") {
        console.error(`Unknown command: ${command}`);
        process.exit(1);
    }

    // "http://localhost:4567/grape" -> host "localhost", port 4567, path "/grape"
    const rest = url.slice("http://".length);
    const slash = rest.indexOf("/");
    const hostAndPort = slash === -1 ? rest : rest.slice(0, slash);
    const path = slash === -1 ? "/" : rest.slice(slash);
    const [host, port = "80"] = hostAndPort.split(":");

    const socket = net.createConnection({ host, port: Number(port) }, () => {
        socket.write(`GET ${path} HTTP/1.0\r\n` + `Host: ${hostAndPort}\r\n` + `\r\n`);
    });
    let chunks = []
    // For now, print everything the server sends back.
    socket.on("data", (chunk) => {
        chunks.push(chunk)
    
    });

    socket.on('end',()=>{
        const httpResponse = Buffer.concat(chunks).toString()


        const [headers,body] = [httpResponse.slice(0,httpResponse.indexOf('\r\n\r\n')),httpResponse.slice(httpResponse.indexOf('\r\n\r\n')+'\r\n\r\n'.length)]
        console.log(body)
    })
}

main();
