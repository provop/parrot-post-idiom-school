'use strict';
const Parrot = (() => {
  const model = 'openai/gpt-5.4-nano';
  const idioms = [
    {hi:'ऊँट के मुँह में जीरा',roman:'Oont ke munh mein jeera',literal:'A cumin seed in a camel’s mouth.',hint:'Picture an enormous camel being offered just one tiny seed.',note:'We say this when something is far too little for the need.',key:0},
    {hi:'दाल में कुछ काला है',roman:'Daal mein kuch kaala hai',literal:'Something dark in the lentils.',hint:'The pot looks ordinary, but something doesn’t seem quite right.',note:'It means something seems suspicious, not necessarily that anything is proven.',key:1},
    {hi:'एक तीर से दो निशाने',roman:'Ek teer se do nishaane',literal:'Two targets with one arrow.',hint:'One action does the work of two.',note:'This fits when a single action achieves two different goals.',key:2}
  ];
  const rules=['It is much too little for what is needed.','Something about the situation seems suspicious.','One action achieves two different goals.'];
  const examples=['A whole cricket team gets one slice of mango.','Someone says the jar is sealed, but its ribbon is cut.','A walk to return a book also takes the dog out.'];
  const sets=[
    ['One small cup of water for an entire thirsty garden.','A parcel marked “empty” rattles when it is moved.','A repair café fixes a lamp and teaches a child how circuits work.'],
    ['A single umbrella is offered to a crowd at a rainy bus stop.','A missing chalk box reappears before anyone mentions it.','A bicycle ride delivers the invitations and doubles as exercise.'],
    ['The school library gets just one bookmark for a hundred readers.','There are fresh footprints in the shop that hasn’t opened yet.','The bird feeder keeps birds fed and lets a class sketch them.'],
    ['One spoonful of rice is all that is left for a big team lunch.','A chess piece moved while both players were away from the board.','A cooking lesson makes dinner and gives everyone practice measuring.']
  ];
  const letters=['A','B','C'];
  function order(seed){return [[1,0,2],[2,1,0],[0,2,1],[2,0,1],[1,2,0],[0,1,2]][seed%6];}
  function cards(seed,values){return order(seed).map(k=>({k,t:values[k]}));}
  function makeQuiz(turn,lesson){return cards(turn+lesson+4,sets[(turn+lesson)%sets.length]);}
  function answers(lesson,r,e,quiz){
    return {model, messages:[{role:'system',content:'You are Mithu, a curious young parrot. Pretend you do not know the expression yet; use the lesson from your teacher. When their two clues point different ways, make your best choice. Pick the fresh scene most consistent with what you were taught. Reply with only A, B, or C. No tools.'},{role:'user',content:JSON.stringify({expression:idioms[lesson].hi,literal:idioms[lesson].literal,teacherMeaning:rules[r],teacherExample:examples[e],freshScenes:quiz.map((c,j)=>letters[j]+': '+c.t)})}],max_completion_tokens:256,reasoning_effort:'low',stream:false};
  }
  function practice(r,e,quiz){return quiz.findIndex(c=>c.k===(r===e?r:e));}
  function decode(v){if(typeof v!=='string'||!/^\s*[ABC]\s*$/.test(v))throw Error('format');return letters.indexOf(v.trim());}
  return {model,idioms,rules,examples,sets,letters,order,cards,makeQuiz,answers,practice,decode};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=Parrot;
