import {test} from 'node:test'
import assert from 'node:assert/strict'
import {tabletAddress,createTabletSession} from '../tablet.js'

test('Tablet entry chooses a private network, never a VPN or a public address',()=>{
 const adapter=address=>[{family:'IPv4',address,internal:false}]
 const choices={utun0:adapter('10.2.2.2'),en4:adapter('203.0.113.23')}
 assert.equal(tabletAddress(choices),undefined)
 assert.equal(tabletAddress({...choices,en0:adapter('192.168.1.9')}),'192.168.1.9')
})

test('Tablet links change at startup and do not allow writes or unrelated files',()=>{
 const {server,base}=createTabletSession()
 const other=createTabletSession().base
 assert.notEqual(base,other)
 const request=(method,url)=>{
  let status
  const res={setHeader(){},writeHead(s){status=s;return this},end(){}}
  server.emit('request',{method,url},res)
  return status
 }
 for(const path of ['/','/index.html',other,base+'../index.html',base+'%2e%2e/zoo.js',base+'package.json',base+'src/app.js']){
  assert.equal(request('GET',path),404)
 }
 assert.equal(request('POST',base),404)
})
