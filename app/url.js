
export const URL_TYPE = Object.freeze({
    FILE:Symbol('FILE'),
    DATA:Symbol('DATA'),
    LINK:Symbol('LINK'),
})

export function isURL(url){

    return url.startsWith('http://') || url.startsWith('https://') || url.startsWith('file://') || url.startsWith('data:')   
}

export function URL2Obj(url){
    const isWindows = process.platform.toLowerCase().includes('win')
    if(url.startsWith('data:')){
        const scheme = url.slice(0,'data:'.length)
        let rest = url.slice('data:'.length)
        let [mediaType,data] = rest.split(',')
        let encoding = mediaType.includes(';') ? mediaType.split(';')[1] : null
        mediaType = mediaType.includes(';') ? mediaType.split(';')[0] : mediaType
        const type = URL_TYPE.DATA
        return {scheme,mediaType,encoding,data,type}
    }
    if(url.startsWith('file://')){
        const scheme = url.slice(0,'file://'.length)
        let path = url.slice('file://'.length)
        path = decodeURIComponent(isWindows && path.startsWith('/') ? path.slice(1):path)
        const type = URL_TYPE.FILE
        return {type,scheme,path}
    }
    else{

        const scheme = url.slice(0,url.indexOf('//'))
        const rest = url.slice(url.indexOf('//') + '//'.length);
        const slash = rest.indexOf("/");
        const hostAndPort = slash === -1 ? rest : rest.slice(0, slash);
        const path = slash === -1 ? "/" : rest.slice(slash);
        
        let defaultPort = '80'
        if(scheme=='https:') defaultPort = '443'
    
        const [host, port = defaultPort] = hostAndPort.split(":");
        const type = URL_TYPE.LINK
        return {host,port,path,hostAndPort,scheme,type}
    }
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

export function resolve(baseURL,secondURL){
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