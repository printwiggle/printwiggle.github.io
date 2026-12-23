/* Easter Egg Hunt Clue Maker. Runs fully in the browser: no network calls, no storage. */
(function () {
  'use strict';

  // ---------- Hiding spots and clues. All rhymes are original to this site. ----------
  // [id, button label, name used in "Hide at: ...", 'in' | 'out', [two rhymes that name the place], [two riddles]]
  var SPOTS = [
    ['sofa', 'Sofa', 'the sofa', 'in',
      ["Hop, hop, hop to the comfy seat.\nLook on the sofa for your next treat!",
       "Where do we sit to watch TV?\nPeek at the sofa, one, two, three!"],
      ["I have arms but cannot wave, and cushions soft and deep.\nThe family sits on me at night, and sometimes falls asleep.",
       "Coins and crumbs fall into me and vanish out of sight.\nI'm where you flop to watch a show on a cozy movie night."]],
    ['fridge', 'Fridge', 'the fridge', 'in',
      ["Brr, brr, brr, it's cold in here!\nOpen the fridge, your clue is near.",
       "Milk and cheese and juice to sip.\nThe fridge is next on your little trip!"],
      ["I hum all day and keep my cool, my light turns on for you.\nI guard the milk and eggs and cheese, and now I guard a clue.",
       "I'm the coldest spot in the kitchen, though I never see the snow.\nWhen tummies rumble, I am the place where hungry people go."]],
    ['bathtub', 'Bathtub', 'the bathtub', 'in',
      ["Splish, splash, rub-a-dub-dub!\nYour next clue waits in the bathtub.",
       "Where do bubbles float and pop?\nThe bathtub is your next stop!"],
      ["I fill right up but never drink, I'm ringed with bubbles and foam.\nRubber ducks sail over me, the wettest place at home.",
       "You climb in dirty, climb out clean, and pull my plug to go.\nLook where the water swirls away for the next thing you should know."]],
    ['bed', 'Your bed', 'the bed', 'in',
      ["Yawn and stretch, sleepyhead!\nGo and look upon your bed.",
       "Where do you snuggle up at night?\nCheck your bed, the clue's in sight!"],
      ["I have four legs but never walk, a head but not a face.\nYou visit me when stars come out. Go search your dreaming place.",
       "I'm made each morning, messed by night, with blankets piled up deep.\nThe clue is tucked where you get tucked when it is time to sleep."]],
    ['shoes', 'Shoe rack', 'the shoe rack', 'in',
      ["Left foot, right foot, one and two.\nLook where we keep every shoe!",
       "Boots and sneakers, side by side.\nBy the shoe rack, clues can hide!"],
      ["We come in pairs and have long tongues, but never speak at all.\nFind the place we wait in rows for someone's feet to call.",
       "Laces, buckles, muddy soles, we carry you all day.\nSearch the spot where we are parked when you come in from play."]],
    ['washer', 'Washing machine', 'the washing machine', 'in',
      ["Swish and swoosh, the clothes get clean.\nLook by the washing machine!",
       "Dirty socks go round and spin.\nLook beside the washer and grin!"],
      ["I have a round glass window, but I'm no ship at sea.\nI spin your socks through soapy storms. Look on top of me.",
       "Feed me shirts all streaked with mud, I'll spin them till they're new.\nLook on top or by my side, and you will find your clue."]],
    ['table', 'Kitchen table', 'the kitchen table', 'in',
      ["Breakfast, lunch and dinner too.\nUnder the table hides a clue!",
       "Forks and spoons and plates to share.\nLook at the table, a clue is there!"],
      ["I have four legs and one flat back, and I am set each day.\nPlates and elbows rest on me. Look under, I would say.",
       "Homework, puzzles, birthday cake, I've held them all with pride.\nThe family gathers round my edge. Check my underside."]],
    ['bookshelf', 'Bookshelf', 'the bookshelf', 'in',
      ["Stories big and stories small.\nLook on the bookshelf by the wall!",
       "Where do all the storybooks stay?\nThe bookshelf has a clue today!"],
      ["I hold a thousand stories, yet I cannot read a line.\nLook between the covers standing straight along my spine.",
       "Dragons, pirates, talking bears all live on me in rows.\nFind the place where stories sleep until a reader shows."]],
    ['tv', 'TV', 'the TV', 'in',
      ["Cartoons, movies, shows to see.\nLook around the big TV!",
       "Click, click, click, what will we see?\nYour next clue is near the TV!"],
      ["I'm black and blank until you click, then full of sound and light.\nCartoons live inside my glass. Look near me, left and right.",
       "The remote control is my best friend, it tells me what to do.\nI show the weather and the news, and today I show a clue."]],
    ['sink', 'Kitchen sink', 'the kitchen sink', 'in',
      ["Drip, drip, drop, the water's on.\nLook by the kitchen sink, go on!",
       "Where do the dirty dishes land?\nThe kitchen sink! Go lend a hand."],
      ["Two taps I have, one hot, one cold, and a drain that gulps things down.\nPlates come to me to take a bath, the busiest bowl in town.",
       "I'm full of suds but I'm no tub, I'm in the room with pans.\nLook where the sponge and soap are kept and people wash their hands."]],
    ['stairs', 'Stairs', 'the stairs', 'in',
      ["Up, up, up and down again.\nLook on the stairs and count to ten!",
       "One step, two steps, three steps, four.\nThe stairs are hiding something more!"],
      ["I go up and I go down, yet I never move at all.\nCount my steps as you search, and hold the rail so you don't fall.",
       "Every day you climb on me to reach the rooms up high.\nSomewhere beside my steps is a clue. Start low, and climb, and spy."]],
    ['door', 'Front door', 'the front door', 'in',
      ["Knock, knock, knock, who is there?\nLook by the front door, if you dare!",
       "Ding dong, ding dong, who can it be?\nRun to the front door, quick, and see!"],
      ["I swing wide open, slam tight shut, and wear a lock and key.\nEvery guest who visits you must first knock on me.",
       "I'm the first to say hello and the last to say goodbye.\nI keep the wind and rain outside. Now search me, low and high."]],
    ['closet', 'Closet', 'the closet', 'in',
      ["Shirts and dresses, coats and more.\nLook behind the closet door!",
       "Where do your clothes hang in a row?\nThe closet is the place to go!"],
      ["Open my doors and you will find sleeves without an arm.\nLook down low beside the door. The clue is safe from harm.",
       "I hide your clothes behind my doors and never wear a thing.\nOpen up and look down low to see what I can bring."]],
    ['toybox', 'Toy box', 'the toy box', 'in',
      ["Blocks and dolls and cars and bears.\nLook in the toy box, a clue is there!",
       "Where do your toys all go to sleep?\nOpen the toy box, take a peep!"],
      ["I'm full of bears that never growl and cars that need no road.\nAt tidy-up time you fill me up. Dig through my jumbled load.",
       "Lift my lid and out they come: blocks and balls and trains.\nThe clue is hiding with the things that keep you busy when it rains."]],
    ['clock', 'Clock', 'the clock', 'in',
      ["Tick, tock, tick, tock, hear the chime.\nLook by the clock, it's clue-finding time!",
       "Round face, numbers, hands that go.\nThe clock has something you should know!"],
      ["I have a face but cannot smile, two hands but cannot clap.\nI tell you when it's time for school and time to take a nap.",
       "I run all day but never leave, and count from one to twelve.\nLook up to where I tick and tock, on a wall or on a shelf."]],
    ['mirror', 'Mirror', 'the mirror', 'in',
      ["Who is that kid looking at you?\nBy the mirror waits a clue!",
       "Make a face, silly and wide.\nLook by the mirror, the clue's beside!"],
      ["Look at me and you'll see you, I copy all you do.\nWave your hand and I wave back. Near me waits a clue.",
       "I show your left side as your right and never tell a lie.\nMake a funny face at me, then take a look close by."]],
    ['laundry', 'Laundry basket', 'the laundry basket', 'in',
      ["Smelly socks and shirts, oh my!\nThe laundry basket, give it a try!",
       "Where do dirty clothes get tossed?\nThe laundry basket, don't get lost!"],
      ["I'm full of holes but hold a lot, and what I hold's not sweet.\nYesterday's shirts all land in me, and socks from stinky feet.",
       "I wait and wait for washing day with a pile that grows and grows.\nHold your nose and dig around under the dirty clothes."]],
    ['pantry', 'Pantry', 'the pantry', 'in',
      ["Crackers, cereal, snacks to munch.\nLook in the pantry before lunch!",
       "Where do we keep the yummy snacks?\nThe pantry! Look between the packs."],
      ["Boxes, jars and cans in rows, I'm a kitchen treasure cave.\nBehind the cereal you eat is the next clue that you crave.",
       "Hungry hunters come to me when dinner's far away.\nSearch the shelves where snacks are kept and you will find your way."]],
    ['lamp', 'Lamp', 'the lamp', 'in',
      ["Click! The light is shining bright.\nLook by the lamp, left and right!",
       "When it's dark I help you see.\nFind the lamp and look by me!"],
      ["I wear a hat but have no head, I glow but I'm no sun.\nFlip my switch when it gets dark. Look under me, you've nearly won.",
       "By day I stand here doing nothing, by night I'm reading's friend.\nLook around my base, and you are closer to the end."]],
    ['toothbrush', 'Toothbrush', 'the toothbrushes', 'in',
      ["Brush, brush, brush until they shine.\nBy your toothbrush is the next sign!",
       "Up and down and round and round.\nNear the toothpaste, look around!"],
      ["I have bristles but I'm no broom, I work two times a day.\nFind me standing in my cup, where I chase the germs away.",
       "Squeeze my partner from the middle and someone might complain.\nLook where minty foam gets spat and rinsed right down the drain."]],
    ['plant', 'Houseplant', 'the houseplant', 'in',
      ["Green, green leaves that drink and grow.\nLook by the plant, then off you go!",
       "It lives in a pot and loves the sun.\nCheck the houseplant, clever one!"],
      ["I live indoors but love the sun, I drink but have no cup.\nI wear a pot instead of shoes. Lift my leaves and look close up.",
       "I never walk, I never talk, I'm green from top to toe.\nForget to water me, I droop. Check my pot, down low."]],

    ['mailbox', 'Mailbox', 'the mailbox', 'out',
      ["Letters, cards, a parcel too.\nThe mailbox has a note for you!",
       "Where does the mail carrier stop?\nLook by the mailbox, hop, hop, hop!"],
      ["I'm fed with letters every day but never chew a bite.\nI wait outside on just one leg, in sunshine and at night.",
       "Postcards, parcels, birthday cards: they all get dropped in me.\nPull my little door and look. Special delivery!"]],
    ['hose', 'Garden hose', 'the garden hose', 'out',
      ["Swish, swish, water for the flowers.\nLook by the hose that makes the showers!",
       "Long and bendy, spray, spray, spray.\nThe garden hose will show the way!"],
      ["I'm long and thin and coiled up tight, but I am not a snake.\nTurn the tap and I will spit a river or a lake.",
       "I lie curled up beside the wall till flowers need a drink.\nFollow me from end to end. The clue is close, I think."]],
    ['tree', 'Tree', 'the tree', 'out',
      ["Tall, tall trunk and leaves up high.\nLook by the tree that touches the sky!",
       "Birds sing in it all day long.\nLook by the tree, you can't go wrong!"],
      ["I have a trunk but pack no clothes, a bark but not a bite.\nBirds build houses in my arms. Look near my roots, left and right.",
       "I started as a tiny seed and now I'm taller than you.\nMy leaves give shade on sunny days. Around my foot is a clue."]],
    ['swing', 'Swing', 'the swing', 'out',
      ["Back and forth, up to the sky!\nLook by the swing, go on, try!",
       "Push me high and push me low.\nThe swing is where you need to go!"],
      ["I fly without a pair of wings and never leave my place.\nPump your legs and hold on tight, with wind upon your face.",
       "Back and forth, back and forth, I never get anywhere.\nSit on me and kick the sky. The clue is waiting there."]],
    ['slide', 'Slide', 'the slide', 'out',
      ["Climb up high and whoosh, come down!\nThe slide has the best clue in town!",
       "Up the ladder, down you glide.\nYour next clue is by the slide!"],
      ["Climb my ladder to the top, then gravity does the rest.\nI'm smooth and quick. Check where you land to pass this little test.",
       "You go up me using steps and come down with a shout.\nLook underneath my slippery slope before your time runs out."]],
    ['flowerpot', 'Flower pot', 'the flower pot', 'out',
      ["Pretty petals, red and blue.\nThe flower pot is hiding a clue!",
       "Little leaves and buds that grow.\nBy the flower pot, look low!"],
      ["I'm round and full of dirt, and yet I'm pretty as can be.\nSomething colorful grows from my top. Look underneath of me.",
       "Bees fly in to visit what is blooming in my bowl.\nTip me gently, look beneath, and you'll be near your goal."]],
    ['car', 'Car', 'the car', 'out',
      ["Beep, beep, vroom, let's take a ride!\nLook by the car, on the outside!",
       "Four round wheels go round and round.\nBy the car, a clue is found!"],
      ["I have four wheels and a horn that honks, and lights I flash at night.\nI drink at the station, not the tap. Check my mirrors, left and right.",
       "I sleep in the driveway or garage and take you to the shops.\nStay outside and look for me where the windshield wiper stops."]],
    ['bike', 'Bicycle', 'the bicycle', 'out',
      ["Ring, ring, ring, pedal away!\nYour bike has a clue for you today!",
       "Two wheels spinning, off we go.\nLook by the bike, nice and slow!"],
      ["I have two wheels, a seat, a bell, and need your legs to go.\nWithout a kickstand I fall down. Check my basket or below.",
       "Training wheels once held me up until you learned to ride.\nWear your helmet, grab my bars. The clue is by my side."]],
    ['doormat', 'Doormat', 'the doormat', 'out',
      ["Wipe your feet, one, two, three.\nUnder the doormat, what do you see?",
       "It says hello beside the door.\nLift the mat up off the floor!"],
      ["Everyone walks all over me, and I don't mind a bit.\nI say welcome at the door. Lift my corner, that is it.",
       "Muddy boots get wiped on me before they go inside.\nI lie flat out by the door. Underneath, things hide."]],
    ['shed', 'Garden shed', 'the garden shed', 'out',
      ["Rakes and shovels, tools galore.\nLook by the shed, beside the door!",
       "A little house for garden things.\nRun to the shed and see what it brings!"],
      ["I'm a house where no one sleeps, at the bottom of the yard.\nSpades and spiders live in me. Finding me is not so hard.",
       "The lawn mower naps inside my walls with rakes and pots and seeds.\nKnock upon my wooden door for the thing a hunter needs."]],
    ['bin', 'Trash can', 'the trash can', 'out',
      ["Yucky, stinky, hold your nose!\nBy the trash can is where it goes!",
       "Where does all the rubbish go?\nBy the bin! Now don't be slow."],
      ["I eat what no one wants to keep and never brush my teeth.\nA truck comes by to empty me. Look behind me, not beneath.",
       "I have a lid and a hungry mouth, and I'm full by the end of the week.\nI'm smelly, so be quick! Around my back is what you seek."]],
    ['bench', 'Garden bench', 'the garden bench', 'out',
      ["Sit and rest your little feet.\nLook by the bench, a garden seat!",
       "A seat outside for two or three.\nThe garden bench, come look with me!"],
      ["I'm a seat that lives outdoors in rain and sun and snow.\nRest on me and watch the birds, then check down below.",
       "I have a back and legs and arms, but I'm not alive at all.\nI sit in the garden all year long. Look under me, and crawl."]],
    ['wateringcan', 'Watering can', 'the watering can', 'out',
      ["Sprinkle, sprinkle, flowers drink.\nThe watering can is next, I think!",
       "It has a spout and makes it rain.\nFind the watering can again!"],
      ["I have a long nose full of holes and make it rain on cue.\nFlowers love it when I tip. Inside me waits a clue.",
       "I carry water but I'm no cloud, I have a handle and spout.\nThe garden's thirsty plants know me. Look in before you pour out."]],
    ['gate', 'Garden gate', 'the garden gate', 'out',
      ["Creak, creak, swing and glide.\nBy the gate, a clue can hide!",
       "Open, shut, and click the latch.\nThe garden gate has a clue to catch!"],
      ["I'm part of the fence, but I can swing; I'm a door without a house.\nStay in the yard and check my post, as quiet as a mouse.",
       "I creak hello and click goodbye and keep the dog inside.\nKeep me shut and stay in the yard. Check my post, each side."]],
    ['sandbox', 'Sandbox', 'the sandbox', 'out',
      ["Dig, dig, dig with a pail and spade.\nThe sandbox is where a clue was laid!",
       "Castles, buckets, sand in your shoes.\nLook in the sandbox for more clues!"],
      ["I'm a tiny beach without a sea, a desert in a square.\nBuild a castle, dig a moat. The clue is buried there.",
       "Buckets, spades and little trucks all play inside my frame.\nSift through my golden grains to win this hunting game."]]
  ];

  var FINISH = {
    easter: "You cracked it!\nYour Easter surprise is here!",
    treasure: "X marks the spot!\nYou found the treasure.",
    birthday: "You did it!\nHappy birthday, this one is yours!",
    christmas: "The hunt is done!\nMerry Christmas, open it up!",
    valentine: "You made it to the end!\nHappy Valentine's Day!"
  };
  var ICON = {
    easter: '<svg viewBox="0 0 32 34" aria-hidden="true"><path d="M16 3C10 3 5 13 5 20a11 11 0 0 0 22 0C27 13 22 3 16 3z" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M6.500 18l3.200 3 3.200-3 3.100 3 3.100-3 3.200 3 3.200-3" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/></svg>',
    treasure: '<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-dasharray="3 3"/><path d="M10 10l12 12M22 10L10 22" fill="none" stroke="currentColor" stroke-width="3.400" stroke-linecap="round"/></svg>',
    birthday: '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 3c-5.500 0-9 4-9 9s4 10 9 10 9-5 9-10-3.500-9-9-9zM16 22l-2.500 3h5zM16 25c-3 3 3 3 0 6" fill="none" stroke="currentColor" stroke-width="2.300" stroke-linejoin="round" stroke-linecap="round"/></svg>',
    christmas: '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 3l7 9h-3.500l5.500 7h-4l5 7H6l5-7H7l5.500-7H9zM16 26v4" fill="none" stroke="currentColor" stroke-width="2.300" stroke-linejoin="round" stroke-linecap="round"/></svg>',
    valentine: '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 28C2 19 3 6 11 6c3 0 5 2 5 4 0-2 2-4 5-4 8 0 9 13-5 22z" fill="currentColor"/></svg>'
  };
  /* Someone who came for a birthday, Christmas or Valentine hunt should not read "Easter" first. */
  var HEAD = { treasure: 'Printable Treasure Hunt Clues', birthday: 'Printable Birthday Treasure Hunt Clues', christmas: 'Printable Christmas Treasure Hunt Clues', valentine: 'Printable Valentine’s Day Scavenger Hunt Clues' };
  var MAX = 8;
  /* Shown to the parent next to the route when one of these spots is picked. */
  var SAFE = {
    mailbox: 'Mailbox: only if yours is away from the road.', washer: 'Washing machine: put the card on top or beside it, never inside.', car: 'Car: parked off the street and locked, with the card on the outside.',
    gate: 'Garden gate: only if it stays shut and does not open onto a road.', bathtub: 'Bathtub: only when it is empty.', fridge: 'Fridge: stick the card on the door or just inside it.', toybox: 'Toy box: if the lid is heavy, put the card on top.',
    shed: 'Garden shed: keep it locked and put the card outside.', stairs: 'Stairs: tape the card to the wall or the rail so nobody slips on it.', bin: 'Trash can: only where it stands in the yard, not at the curb.', closet: 'Closet: put the card by the door, where nobody has to climb in.'
  };
  /* Not picked by the "8 outdoors" and "Mix" buttons, because in many homes they are close to a road. */
  var BY_ROAD = ['mailbox', 'car', 'gate'];

  var BY_ID = {};
  SPOTS.forEach(function (s) { BY_ID[s[0]] = { id: s[0], label: s[1], at: s[2], where: s[3], little: s[4], big: s[5] }; });

  // ---------- State ----------
  var $ = function (id) { return document.getElementById(id); };
  var wrap = $('sheetWrap'), sheet = $('sheet'), routeEl = $('route');
  var route = [];          // spot ids, in hunting order
  var variant = {};        // spot id -> 0 or 1
  var custom = {};         // spot id -> text typed on the card by hand
  var customFinish = null;

  function val(name) {
    var el = document.querySelector('input[name="' + name + '"]:checked');
    return el ? el.value : '';
  }
  function shuffled(list) {
    var a = list.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function clueFor(id) {
    if (custom[id] != null) return custom[id];
    return BY_ID[id][val('age')][variant[id] || 0];
  }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

  // ---------- Spot picker ----------
  function buildPicker() {
    SPOTS.forEach(function (s) {
      var label = el('label');
      var input = el('input');
      input.type = 'checkbox'; input.value = s[0]; input.name = 'spot';
      label.appendChild(input);
      label.appendChild(el('b', '', s[1]));
      $(s[3] === 'in' ? 'spots-in' : 'spots-out').appendChild(label);
    });
  }
  function syncPicker() {
    var full = route.length >= MAX;
    document.querySelectorAll('input[name="spot"]').forEach(function (input) {
      var on = route.indexOf(input.value) !== -1;
      input.checked = on;
      input.disabled = full && !on;
    });
    $('count').textContent = route.length + ' of ' + MAX + ' picked.' + (full ? ' One page holds 8 cards, so untick one to swap it.' : '');
  }

  // ---------- Route list ----------
  function routeButton(symbol, label, action, index, disabled) {
    var b = el('button', '', symbol);
    b.type = 'button'; b.title = label;
    b.setAttribute('aria-label', label);
    b.dataset.action = action; b.dataset.index = index;
    b.disabled = !!disabled;
    return b;
  }
  function renderRoute() {
    routeEl.textContent = '';
    if (!route.length) {
      routeEl.appendChild(el('li', 'empty', 'No spots picked yet. Tick some places above.'));
      $('route-hint').textContent = ''; $('safe-note').hidden = true;
      return;
    }
    route.forEach(function (id, i) {
      var spot = BY_ID[id];
      var li = el('li');
      li.appendChild(el('span', 'r-name', spot.label));
      var btns = el('span', 'r-btns');
      btns.appendChild(routeButton('\u2191', 'Move ' + spot.label + ' earlier', 'up', i, i === 0));
      btns.appendChild(routeButton('\u2193', 'Move ' + spot.label + ' later', 'down', i, i === route.length - 1));
      btns.appendChild(routeButton('\u21BB', 'New wording for ' + spot.label, 'reword', i));
      btns.appendChild(routeButton('\u00D7', 'Remove ' + spot.label, 'remove', i));
      li.appendChild(btns);
      routeEl.appendChild(li);
    });
    $('safe-note').textContent = route.map(function (id) { return SAFE[id]; }).filter(Boolean).join('\n');
    $('safe-note').hidden = !$('safe-note').textContent;
    var prize = { easter: 'the eggs or the basket', treasure: 'the treasure', valentine: 'the valentine or the treat' }[val('theme')] || 'the present';
    $('route-hint').textContent = 'Hand card 1 to the hunters. Card 2 goes at stop 1, card 3 at stop 2, and so on. Put ' + prize + ' at the last stop: ' + BY_ID[route[route.length - 1]].at + '.';
  }

  // ---------- Cards ----------
  function card(kind, headText) {
    var c = el('div', 'clue' + (kind ? ' is-' + kind : ''));
    var head = el('div', 'k-head');
    head.innerHTML = ICON[val('theme')];
    head.appendChild(el('span', '', headText));
    c.appendChild(head);
    var mid = el('div', 'k-mid');
    c.appendChild(mid);
    c.appendChild(el('div', 'k-foot'));
    return c;
  }
  function editable(text, label) {
    var t = el('div', 'k-text', text);
    t.contentEditable = 'true';
    t.spellcheck = true;
    t.setAttribute('role', 'textbox');
    t.setAttribute('aria-multiline', 'true');
    t.setAttribute('aria-label', label);
    return t;
  }

  function renderSheet() {
    var theme = val('theme');
    sheet.className = 'sheet theme-' + theme + ($('f-hide').checked ? '' : ' no-hide');
    wrap.classList.toggle('paper-a4', val('paper') === 'a4');
    sheet.textContent = '';

    route.forEach(function (id, i) {
      var c = card('', 'Clue ' + (i + 1));
      var t = editable(clueFor(id), 'Clue ' + (i + 1) + '. You can edit it.');
      t.dataset.spot = id;
      c.querySelector('.k-mid').appendChild(t);
      c.querySelector('.k-foot').textContent = i === 0 ? 'Start: hand this card to the hunters' : 'Hide at: ' + BY_ID[route[i - 1]].at;
      sheet.appendChild(c);
    });

    var used = route.length;
    if (used > 0 && used < MAX) {
      var f = card('finish', 'The end');
      var ft = editable(customFinish != null ? customFinish : FINISH[theme], 'Last card. You can edit it.');
      ft.dataset.finish = '1';
      f.querySelector('.k-mid').appendChild(ft);
      f.querySelector('.k-foot').textContent = 'Leave with the prize at: ' + BY_ID[route[used - 1]].at;
      sheet.appendChild(f);
      used++;
    }
    for (; used < MAX; used++) {
      var b = card('blank', 'Clue ___');
      var mid = b.querySelector('.k-mid');
      for (var n = 0; n < 4; n++) mid.appendChild(el('i'));
      b.querySelector('.k-foot').textContent = 'Hide at: ____________';
      sheet.appendChild(b);
    }

    // The page size has to be set in an @page rule, which cannot read CSS variables.
    var tag = $('page-size') || document.head.appendChild(Object.assign(document.createElement('style'), { id: 'page-size' }));
    tag.textContent = '@page { size: ' + (val('paper') === 'a4' ? 'A4' : 'letter') + ' portrait; margin: 0; }';
    fit();
  }

  // Shrink the text of any card that overflows. Sizes are in container units, so a fit on screen is a fit on paper.
  function fitOne(t) {
    var mid = t.parentNode, fs = 2.6, guard = 0;
    t.style.setProperty('--fs', fs);
    while (mid.scrollHeight > mid.clientHeight + 1 && fs > 1.3 && guard++ < 40) {
      fs = Math.round((fs - 0.1) * 100) / 100;
      t.style.setProperty('--fs', fs);
    }
  }
  function fit() { sheet.querySelectorAll('.k-text').forEach(fitOne); }

  function renderAll() {
    $('age-hint').textContent = val('age') === 'big'
      ? 'Riddles that describe the place without naming it.'
      : 'Short rhymes that name the place. Read them aloud together.';
    syncPicker();
    renderRoute();
    renderSheet();
  }

  // ---------- Wiring ----------
  $('controls').addEventListener('change', function (e) {
    var t = e.target;
    if (t.name === 'spot') {
      var at = route.indexOf(t.value);
      if (t.checked && at === -1 && route.length < MAX) route.push(t.value);
      if (!t.checked && at !== -1) { route.splice(at, 1); delete custom[t.value]; }
    }
    if (t.name === 'age') custom = {};
    if (t.name === 'theme') customFinish = null;
    renderAll();
  });

  $('controls').addEventListener('click', function (e) {
    var q = e.target.closest('[data-quick]');
    if (!q) return;
    var kind = q.dataset.quick;
    var ins = SPOTS.filter(function (s) { return s[3] === 'in'; }).map(function (s) { return s[0]; });
    var outs = SPOTS.filter(function (s) { return s[3] === 'out' && BY_ROAD.indexOf(s[0]) < 0; }).map(function (s) { return s[0]; });
    if (kind === 'in') route = shuffled(ins).slice(0, MAX);
    else if (kind === 'out') route = shuffled(outs).slice(0, MAX);
    else if (kind === 'mix') route = shuffled(shuffled(ins).slice(0, 4).concat(shuffled(outs).slice(0, 4)));
    else route = [];
    custom = {};
    if (kind === 'out' || kind === 'mix') document.querySelectorAll('details.spots').forEach(function (d) { d.open = true; });
    renderAll();
  });

  routeEl.addEventListener('click', function (e) {
    var b = e.target.closest('button[data-action]');
    if (!b) return;
    var i = +b.dataset.index, id = route[i], action = b.dataset.action;
    if (action === 'up' && i > 0) { route[i] = route[i - 1]; route[i - 1] = id; }
    if (action === 'down' && i < route.length - 1) { route[i] = route[i + 1]; route[i + 1] = id; }
    if (action === 'remove') { route.splice(i, 1); delete custom[id]; }
    if (action === 'reword') { variant[id] = variant[id] ? 0 : 1; delete custom[id]; }
    renderAll();
    // Keep keyboard focus on the same control after the list is rebuilt.
    var again = routeEl.querySelector('button[data-action="' + action + '"][data-index="' + Math.min(action === 'up' ? i - 1 : action === 'down' ? i + 1 : i, route.length - 1) + '"]');
    if (again && !again.disabled) again.focus();
  });

  $('btn-order').addEventListener('click', function () {
    route = shuffled(route);
    renderAll();
  });
  $('btn-shuffle').addEventListener('click', function () {
    route.forEach(function (id) { variant[id] = variant[id] ? 0 : 1; });
    custom = {};
    renderAll();
  });

  // Typing on a card keeps that text until the wording, the age group or the spot changes.
  sheet.addEventListener('input', function (e) {
    var t = e.target.closest('.k-text');
    if (!t) return;
    var text = t.innerText.replace(/\n{3,}/g, '\n\n');
    if (t.dataset.finish) customFinish = text; else custom[t.dataset.spot] = text;
    fitOne(t);
  });
  // Paste as plain text so the cards keep their own styling.
  sheet.addEventListener('paste', function (e) {
    if (!e.target.closest('.k-text')) return;
    e.preventDefault();
    var text = (e.clipboardData || window.clipboardData).getData('text');
    document.execCommand('insertText', false, text);
  });

  $('btn-print').addEventListener('click', function () {
    fit();
    window.print();
  });
  window.addEventListener('beforeprint', fit);
  window.addEventListener('resize', fit);

  // ---------- Start-up ----------
  buildPicker();

  // Optional presets from the address bar, e.g. ?spots=sofa,fridge,doormat&age=big&theme=treasure&paper=a4
  var q = new URLSearchParams(location.search);
  ['theme', 'age', 'paper'].forEach(function (n) {
    var v = q.get(n);
    if (!v) return;
    var input = document.querySelector('input[name="' + n + '"][value="' + v.replace(/[^a-z0-9]/gi, '') + '"]');
    if (input) input.checked = true;
  });
  if (q.has('theme') && HEAD[val('theme')]) { document.querySelector('h1').textContent = HEAD[val('theme')]; $('stage').dataset.shapes = val('theme') === 'valentine' ? 'heart' : 'star,coin'; }
  if (q.get('hide') === '0') $('f-hide').checked = false;
  if (q.has('spots')) {
    q.get('spots').split(',').forEach(function (id) {
      if (BY_ID[id] && route.indexOf(id) === -1 && route.length < MAX) route.push(id);
    });
  } else {
    route = ['sofa', 'fridge', 'bookshelf', 'bathtub', 'shoes', 'table', 'bed', 'toybox'];
  }
  if (q.get('v') === '1') route.forEach(function (id) { variant[id] = 1; });
  if (route.some(function (id) { return BY_ID[id].where === 'out'; })) document.querySelectorAll('details.spots').forEach(function (d) { d.open = true; });

  $('year').textContent = new Date().getFullYear();
  renderAll();
  // Fonts can finish loading after the first layout; fit once more when they have.
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
})();
