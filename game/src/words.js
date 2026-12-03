// The game's own word list: common English words, 3 to 8 letters, written for this game.
// A word counts only if it is in this list. The board generator checks which of these words
// can be formed on a board, so the list also decides what the hint can find.
export const WORDS = [
  // 3 letters
  'ace', 'act', 'add', 'age', 'ago', 'air', 'all', 'and', 'ant', 'ape', 'apt', 'arc', 'arm', 'art', 'ash', 'ask', 'ate', 'awe', 'axe',
  'bad', 'bag', 'ban', 'bar', 'bat', 'bay', 'bed', 'bee', 'beg', 'bet', 'bib', 'bid', 'big', 'bin', 'bit', 'bow', 'box', 'boy', 'bud', 'bug', 'bun', 'bus', 'but', 'buy',
  'cab', 'can', 'cap', 'car', 'cat', 'cob', 'cod', 'cog', 'cop', 'cow', 'coy', 'cry', 'cub', 'cue', 'cup', 'cut',
  'dab', 'dad', 'dam', 'day', 'den', 'dew', 'did', 'die', 'dig', 'dim', 'dip', 'doc', 'dog', 'dot', 'dry', 'dub', 'due', 'dug',
  'ear', 'eat', 'eel', 'egg', 'ego', 'elf', 'elk', 'elm', 'end', 'era', 'eve', 'eye',
  'fan', 'far', 'fat', 'fed', 'fee', 'few', 'fig', 'fin', 'fir', 'fit', 'fix', 'fly', 'fog', 'for', 'fox', 'fun', 'fur',
  'gag', 'gap', 'gas', 'gem', 'get', 'gig', 'gin', 'got', 'gum', 'gun', 'gut', 'guy', 'gym',
  'ham', 'has', 'hat', 'hay', 'hen', 'her', 'hey', 'hid', 'him', 'hip', 'his', 'hit', 'hog', 'hop', 'hot', 'how', 'hub', 'hue', 'hug', 'hum', 'hut',
  'ice', 'icy', 'ill', 'ink', 'inn', 'ion', 'its',
  'jam', 'jar', 'jaw', 'jet', 'job', 'jog', 'joy', 'jug', 'jut',
  'keg', 'ken', 'key', 'kid', 'kin', 'kit',
  'lab', 'lad', 'lag', 'lam', 'lap', 'law', 'lay', 'leg', 'let', 'lid', 'lie', 'lip', 'lit', 'log', 'lop', 'lot', 'low',
  'mad', 'man', 'map', 'mat', 'may', 'men', 'met', 'mix', 'mom', 'moo', 'mop', 'mud', 'mug', 'mum',
  'nap', 'net', 'new', 'nil', 'nod', 'nor', 'not', 'now', 'nut',
  'oak', 'oar', 'oat', 'odd', 'off', 'old', 'one', 'opt', 'orb', 'ore', 'our', 'out', 'owl', 'own',
  'pad', 'pal', 'pan', 'pat', 'paw', 'pay', 'pea', 'pen', 'per', 'pet', 'pie', 'pig', 'pin', 'pit', 'ply', 'pod', 'pop', 'pot', 'pry', 'pub', 'pun', 'pup', 'put',
  'rag', 'ram', 'ran', 'rap', 'rat', 'raw', 'ray', 'red', 'rib', 'rid', 'rig', 'rim', 'rip', 'rob', 'rod', 'rot', 'row', 'rub', 'rug', 'rum', 'run', 'rut',
  'sad', 'sag', 'sap', 'sat', 'saw', 'say', 'sea', 'see', 'set', 'sew', 'she', 'shy', 'sin', 'sip', 'sir', 'sit', 'six', 'ski', 'sky', 'sly', 'sob', 'sod', 'son', 'sop', 'sow', 'soy', 'spa', 'spy', 'sty', 'sub', 'sue', 'sum', 'sun',
  'tab', 'tad', 'tag', 'tan', 'tap', 'tar', 'tea', 'ten', 'the', 'tie', 'tin', 'tip', 'toe', 'ton', 'top', 'tow', 'toy', 'try', 'tub', 'tug', 'two',
  'use', 'van', 'vat', 'vet', 'via', 'vow',
  'war', 'was', 'wax', 'way', 'web', 'wed', 'wet', 'who', 'why', 'win', 'wit', 'woe', 'won',
  'yak', 'yam', 'yap', 'yaw', 'yen', 'yes', 'yet', 'you',
  'zip', 'zoo',
  // 4 letters
  'able', 'acid', 'acre', 'aged', 'also', 'area', 'army', 'away',
  'baby', 'back', 'bake', 'ball', 'band', 'bank', 'bare', 'bark', 'barn', 'base', 'bath', 'beam', 'bean', 'bear', 'beat', 'beef', 'been', 'beer', 'bell', 'belt', 'bend', 'bent', 'best', 'bike', 'bill', 'bird', 'bite', 'blow', 'blue', 'boat', 'body', 'boil', 'bold', 'bolt', 'bomb', 'bond', 'bone', 'book', 'boom', 'boot', 'bore', 'born', 'boss', 'both', 'bowl', 'bulk', 'bull', 'bump', 'burn', 'bush', 'busy',
  'cake', 'calf', 'call', 'calm', 'came', 'camp', 'care', 'cart', 'case', 'cash', 'cast', 'cave', 'cell', 'chef', 'chin', 'chip', 'city', 'clam', 'clan', 'clap', 'claw', 'clay', 'clip', 'club', 'clue', 'coal', 'coat', 'code', 'coil', 'coin', 'cold', 'colt', 'comb', 'come', 'cone', 'cook', 'cool', 'cope', 'copy', 'cord', 'core', 'cork', 'corn', 'cost', 'cozy', 'crab', 'crew', 'crib', 'crop', 'crow', 'cube', 'cult', 'curb', 'cure', 'curl', 'cute',
  'dare', 'dark', 'dart', 'dash', 'data', 'date', 'dawn', 'daze', 'dead', 'deal', 'dear', 'debt', 'deck', 'deed', 'deep', 'deer', 'demo', 'dent', 'deny', 'desk', 'dial', 'dice', 'died', 'diet', 'dime', 'dine', 'dirt', 'dish', 'dive', 'dock', 'does', 'doll', 'dome', 'done', 'door', 'dose', 'dove', 'down', 'drag', 'draw', 'drew', 'drip', 'drop', 'drum', 'duck', 'dude', 'dull', 'dump', 'dust', 'duty',
  'each', 'earl', 'earn', 'ease', 'east', 'easy', 'echo', 'edge', 'edit', 'else', 'emit', 'epic', 'even', 'ever', 'evil', 'exam', 'exit',
  'face', 'fact', 'fade', 'fail', 'fair', 'fall', 'fame', 'fare', 'farm', 'fast', 'fate', 'fear', 'feat', 'feed', 'feel', 'feet', 'fell', 'felt', 'fern', 'file', 'fill', 'film', 'find', 'fine', 'fire', 'firm', 'fish', 'fist', 'five', 'flag', 'flap', 'flat', 'flaw', 'flea', 'flee', 'flex', 'flip', 'flow', 'foam', 'foil', 'fold', 'folk', 'fond', 'font', 'food', 'fool', 'foot', 'ford', 'fork', 'form', 'fort', 'foul', 'four', 'free', 'frog', 'from', 'fuel', 'full', 'fund', 'funk',
  'gain', 'gala', 'game', 'garb', 'gate', 'gave', 'gaze', 'gear', 'gene', 'gent', 'germ', 'gift', 'gill', 'girl', 'give', 'glad', 'glow', 'glue', 'goal', 'goat', 'gold', 'golf', 'gone', 'good', 'gore', 'gown', 'grab', 'gram', 'gray', 'grid', 'grim', 'grin', 'grip', 'grit', 'grow', 'grub', 'guard', 'guess', 'guest', 'guide', 'guild', 'guilt',
  'hair', 'half', 'hall', 'halo', 'halt', 'hand', 'hang', 'hard', 'harm', 'harp', 'hash', 'hate', 'haul', 'have', 'hawk', 'haze', 'head', 'heal', 'heap', 'hear', 'heat', 'heel', 'held', 'hell', 'help', 'herb', 'herd', 'here', 'hero', 'hide', 'high', 'hike', 'hill', 'hint', 'hire', 'hiss', 'hive', 'hoax', 'hold', 'hole', 'holy', 'home', 'hone', 'hood', 'hook', 'hope', 'horn', 'hose', 'host', 'hour', 'huge', 'hull', 'hunt', 'hurl', 'hurt', 'hush',
  'icon', 'idea', 'idle', 'inch', 'info', 'into', 'iron', 'isle', 'item',
  'jazz', 'jeep', 'jerk', 'join', 'joke', 'jolly', 'judge', 'juice', 'jump', 'junk', 'just',
  'keen', 'keep', 'kept', 'kick', 'kill', 'kind', 'king', 'kiss', 'knee', 'knew', 'knit', 'knot', 'know',
  'lace', 'lack', 'lady', 'laid', 'lake', 'lamp', 'land', 'lane', 'large', 'lark', 'lash', 'last', 'late', 'lawn', 'lazy', 'lead', 'leaf', 'leak', 'lean', 'leap', 'learn', 'lease', 'least', 'leave', 'left', 'lend', 'lens', 'less', 'liar', 'life', 'lift', 'like', 'limb', 'lime', 'line', 'link', 'lion', 'list', 'live', 'load', 'loan', 'lock', 'loft', 'lone', 'long', 'look', 'loop', 'loose', 'lord', 'lose', 'loss', 'lost', 'loud', 'love', 'luck', 'lump', 'lunch', 'lung', 'lure', 'lush',
  'made', 'mage', 'maid', 'mail', 'main', 'make', 'male', 'mall', 'many', 'mark', 'mash', 'mask', 'mass', 'mast', 'mate', 'math', 'mayor', 'meal', 'mean', 'meat', 'meet', 'melt', 'memo', 'mend', 'menu', 'mere', 'mess', 'metal', 'meter', 'mice', 'mild', 'mile', 'milk', 'mill', 'mind', 'mine', 'mint', 'miss', 'mist', 'moan', 'mode', 'mole', 'monk', 'mood', 'moon', 'moor', 'more', 'morn', 'most', 'moth', 'move', 'much', 'mule', 'muse', 'mush', 'must', 'mute', 'myth',
  // 5 letters
  'about', 'above', 'abuse', 'actor', 'acute', 'adapt', 'admit', 'adopt', 'adult', 'after', 'again', 'agent', 'agree', 'ahead', 'alarm', 'album', 'alert', 'alike', 'alive', 'allow', 'alone', 'along', 'aloud', 'alpha', 'altar', 'alter', 'among', 'anger', 'angle', 'angry', 'ankle', 'apart', 'apple', 'apply', 'arena', 'argue', 'arise', 'armed', 'armor', 'arose', 'array', 'arrow', 'aside', 'asset', 'atlas', 'attic', 'audio', 'audit', 'avoid', 'awake', 'award', 'aware', 'awful',
  'bacon', 'badge', 'baker', 'basic', 'basin', 'basis', 'beach', 'beard', 'beast', 'began', 'begin', 'begun', 'being', 'below', 'bench', 'berry', 'bible', 'bind', 'birth', 'black', 'blade', 'blame', 'blank', 'blast', 'blend', 'bless', 'blind', 'block', 'blood', 'bloom', 'board', 'bound', 'brain', 'brand', 'brave', 'bread', 'break', 'brick', 'bride', 'brief', 'bring', 'broad', 'brook', 'broom', 'brown', 'brush', 'build', 'bulb', 'bunch', 'burst', 'bury', 'buyer',
  // 6 letters
  'absent', 'accent', 'accept', 'access', 'accuse', 'across', 'action', 'active', 'actual', 'advice', 'advise', 'affair', 'affect', 'afford', 'afraid', 'agency', 'agenda', 'always', 'amount', 'animal', 'annual', 'answer', 'appeal', 'appear', 'arcade', 'around', 'arrive', 'artist', 'asleep', 'aspect', 'assess', 'assign', 'assist', 'assume', 'attach', 'attack', 'attend', 'august', 'author', 'autumn', 'avenue', 'beauty', 'become', 'before', 'behalf', 'behave', 'behind', 'belief', 'belong', 'beside', 'better', 'beyond', 'bitter', 'border', 'borrow', 'bother', 'bottle', 'bottom', 'bought', 'bounce', 'branch', 'breath', 'breeze', 'bridge', 'bright', 'broken', 'bronze', 'bubble', 'bucket', 'budget', 'bullet', 'burden', 'butter', 'button',
  // 7 letters
  'academy', 'account', 'achieve', 'address', 'advance', 'against', 'airport', 'alcohol', 'alleged', 'already', 'amazing', 'america', 'ancient', 'another', 'anxiety', 'apology', 'appoint', 'approve', 'archive', 'arrest', 'article', 'ashamed', 'assemble', 'assert', 'athlete', 'attempt', 'attract', 'average', 'awkward', 'bachelor', 'balance', 'balcony', 'bandage', 'bargain', 'barrier', 'battery', 'bearing', 'because', 'beggar', 'benefit', 'besides', 'between', 'bicycle', 'biggest', 'biology', 'birthday', 'biscuit', 'blanket', 'brother',
  // 8 letters
  'absolute', 'academic', 'accident', 'accurate', 'activity', 'addition', 'adequate', 'airplane', 'although', 'announce', 'approach',
];

export const WORD_SET = new Set(WORDS);
