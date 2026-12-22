import {buildMixamoMap,MIXAMO_NAMES,normalizeMixamo} from './mixamo-map.mjs';
import assert from 'node:assert/strict';
const target=Object.keys(MIXAMO_NAMES).map(name=>({name}));const source=Object.values(MIXAMO_NAMES).map(name=>({name:'mixamorig:'+name}));
const out=buildMixamoMap(target,source);assert.equal(out.missing.length,0);assert.equal(Object.keys(out.names).length,target.length);assert.equal(normalizeMixamo('mixamorigLeftArm'),'leftarm');assert.equal(normalizeMixamo('mixamorig1:RightArm'),'rightarm');assert.equal(buildMixamoMap([{name:'pelvis'}],[]).missing.length,1);assert.equal(buildMixamoMap([{name:'pelvis'}],[{name:'mixamorig:Hips'},{name:'Hips'}]).ambiguous.length,1);console.log('OR bone mapping passed:',target.length);
