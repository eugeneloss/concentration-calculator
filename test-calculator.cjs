const assert = require('node:assert/strict');
const {calculate} = require('./calculator.js');
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-9,`${a} != ${b}`);
for(const [c,i,v,a,expected] of [[3000,12,500,0,10],[3000,12,750,0,9],[3000,12,1000,3,9],[3000,12,1500,6,9],[3000,12,2000,7.5,9],[3000,12,2500,8.4,9],[3000,12,0,100,12],[3000,12,500,100,26.6666666666667],[3000,0,1500,100,50],[3000,100,1500,100,100],[1,.1,.5,.3,.2]]) near(calculate(c,i,v,a).final,expected);
const r=calculate(3000,12,750,0); near(r.minimum,9); near(r.maximum,34); near(r.existing,2250); near(r.change,-3);
for(const args of [[0,12,0,0],[3000,12,3000,0],[3000,12,-1,0],[3000,-1,750,0],[3000,12,750,101],[NaN,12,0,0]]) assert.throws(()=>calculate(...args),RangeError);
console.log('All calculation tests passed.');
