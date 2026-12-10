import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { normalizeCart, cartTotal } from '../src/cart.mjs';

const products=JSON.parse(await readFile(new URL('../src/site-data.json',import.meta.url),'utf8')).products;

test('corrupt or tampered browser storage does not introduce unknown products, options, or invalid quantities',()=>{
  assert.deepEqual(normalizeCart(null,products),[]);
  assert.deepEqual(normalizeCart({},products),[]);
  const safe=normalizeCart([
    null,{id:999,quantity:1},{id:1,option:'not-a-size',quantity:1},
    {id:2,option:'<script>',quantity:1},{id:2,quantity:-1},{id:2,quantity:1.5},
    {id:1,option:'S',quantity:2,price:1},{id:2,quantity:1}
  ],products);
  assert.deepEqual(safe,[{id:1,option:'S',quantity:2},{id:2,option:'',quantity:1}]);
  assert.equal(cartTotal(safe,products),325000);
});

test('repeated additions merge only matching options and cap quantity at 99',()=>{
  assert.deepEqual(normalizeCart([
    {id:1,option:'S',quantity:2},{id:1,option:'M',quantity:1},
    {id:1,option:'S',quantity:100}
  ],products),[{id:1,option:'S',quantity:99},{id:1,option:'M',quantity:1}]);
});

test('totals use catalog prices and do not trust stored prices',()=>{
  assert.equal(cartTotal([{id:1,option:'L',quantity:3,price:0},{id:2,quantity:2,price:999999}],products),500000);
  assert.equal(cartTotal([{id:5,option:'Long',quantity:1},{id:5,option:'Short',quantity:2}],products),240000);
});
