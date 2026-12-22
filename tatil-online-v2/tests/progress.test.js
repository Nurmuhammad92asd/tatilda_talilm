import test from 'node:test';
import assert from 'node:assert/strict';
import {studentProgress,classMonitoring} from '../src/progress.js';
const now=Date.parse('2026-12-22T08:00:00Z'), p={id:'1',class_id:'5-A',role:'student',active:true,created_at:'2026-12-10T00:00:00Z'};
const a=[{id:'q',subject:'Matematika',grade:5,kind:'quiz'},{id:'r',subject:'Mutolaa',grade:5,kind:'reading'},{id:'w',subject:'Matematika',grade:5,kind:'assignment'},{id:'old',subject:'Arxiv',grade:5,due_at:'2026-12-01T00:00:00Z'},{id:'foreign',subject:'Other',grade:5,class_id:'5-D'},{id:'archived',subject:'Archive',grade:5,archived_at:'2026-12-21T00:00:00Z'}];
const s=[{activity_id:'q',student_id:'1',score:100,submitted_at:'2026-12-22T05:00:00Z'},{activity_id:'r',student_id:'1',score:60,submitted_at:'2026-12-21T05:00:00Z'},{activity_id:'w',student_id:'1',score:null,submitted_at:'2026-12-20T21:00:00Z'},{activity_id:'q',student_id:'2',score:20,submitted_at:'2026-12-22T05:00:00Z'}];
test('personal progress, local Tashkent days and no other-person rows',()=>{
 const r=studentProgress(p,a,s,now);assert.equal(r.stats.attempted,3);assert.equal(r.stats.graded,2);assert.equal(r.stats.perfect,1);assert.equal(r.stats.reading,1);assert.equal(r.streak,2);assert.equal(r.days.at(-2).count,2);assert.equal(r.subjects.length,2);
});
test('class monitoring counts missing and pending with fair eligibility',()=>{
 const [r]=classMonitoring([{id:'5-A',grade:5,active:true}],[p,{...p,id:'2'}],a,s,now);
 assert.deepEqual(r,{id:'5-A',learners:2,expected:6,submitted:4,graded:3,pending:1,missing:2,completion:50,average:60});
});
