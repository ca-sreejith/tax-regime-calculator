import test from 'node:test';
import assert from 'node:assert/strict';
import {parseCurrency} from '../src/currency-input.js';
test('currency parser preserves monetary amounts',()=>{
 for(const [input,expected] of [['15,00,000',1500000],['₹1,23,456.75',123456.75],['-2,50,000',-250000],['',0],['0',0],['1,000,000',1000000]]) assert.equal(parseCurrency(input),expected);
 for(const value of ['abc','1e6','12.3.4','-','1,2','9007199254740992']) assert.ok(Number.isNaN(parseCurrency(value)),value);
});
