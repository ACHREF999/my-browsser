

export function URL2Obj(url){
    const scheme = url.slice(0,url.indexOf('//'))
    const rest = url.slice(url.indexOf('//') + '//'.length);
    const slash = rest.indexOf("/");
    const hostAndPort = slash === -1 ? rest : rest.slice(0, slash);
    const path = slash === -1 ? "/" : rest.slice(slash);
    
    let defaultPort = '80'
    if(scheme=='https:') defaultPort = '443'

    const [host, port = defaultPort] = hostAndPort.split(":");

    return {host,port,path,hostAndPort,scheme}
}

function resolveDirectoryChange(url){
    const {host,port,path,hostAndPort,scheme} = URL2Obj(url)
    let segments = path.startsWith('/') ? path.slice(1).split('/') : path.split('/')

    let finalSegments = []
    let lastSegmentDot = false
    for(let segment of segments){
        if(segment=='.'){
            lastSegmentDot = true
            continue;
        }
        if(segment =='..' && finalSegments.length==0){
            lastSegmentDot = true
            continue
        }
        if(segment == '..'){
            lastSegmentDot = true
            finalSegments.pop()
        }
        else{
            lastSegmentDot = false
            finalSegments.push(segment)
        }

    }


    let resolvedURL =  scheme + '//' + hostAndPort + '/' + finalSegments.join('/') + (lastSegmentDot ? '/':'')
    return resolvedURL
}

export function resolveURL(baseURL,secondURL){
    const {host,port,path,hostAndPort,scheme} = URL2Obj(baseURL)
    // console.log({host,port,path,hostAndPort,scheme} )
    let resolvedURL =''
    if(secondURL.indexOf('://') > 0){
        resolvedURL = secondURL
        return resolveDirectoryChange(resolvedURL)
    }
    if(secondURL.startsWith('//')){
        resolvedURL = scheme + secondURL
        return resolveDirectoryChange(resolvedURL)

    }
    if(secondURL.startsWith('/')){
        resolvedURL = scheme+'//'+hostAndPort+secondURL
        return resolveDirectoryChange(resolvedURL)

    }
    if(secondURL.startsWith('?')){
        resolvedURL = baseURL + secondURL
        return resolveDirectoryChange(resolvedURL)

    }
    // we replace the last segment of the baseURL with the secondURL
    if(path.length<=1){
        resolvedURL = baseURL + '/' + secondURL
        return resolveDirectoryChange(resolvedURL)

    }

    let segments = path.startsWith('/') ? path.slice(1).split('/') : path.split('/')
    segments.pop()
    segments = [...segments, ...secondURL.split('/')]
    
    resolvedURL = scheme + '//' + hostAndPort + '/' + segments.join('/')
    resolvedURL = resolveDirectoryChange(resolvedURL)
    
        
    
    
    


    return resolvedURL
}