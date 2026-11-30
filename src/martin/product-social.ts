export type CardReview = {
  quote: string;
  name: string;
  place: string;
  dark?: boolean;
};

export type VoiceNote = {
  name: string;
  place: string;
  quote: string;
  transcript: string;
  seconds: number;
};

export const PRODUCT_SOCIAL: Record<string, { reviews: CardReview[]; voices: VoiceNote[] }> = {
  salted: {
    reviews: [
      { quote: "The salt stays on the shell. The seed inside is still sweet. That is the whole trick, and they got it right.", name: "Elena V.", place: "Glendale" },
      { quote: "I buy the case now. The last bag cracks like the first.", name: "Marcus T.", place: "Amazon", dark: true },
      { quote: "Loud, clean, not greasy. I keep one in the car and one at the desk.", name: "Priya S.", place: "Burbank" },
      { quote: "Better than the stadium bags. Smaller salt, bigger crunch.", name: "Jonah R.", place: "Walmart" },
      { quote: "My kids finish a bag on the way to practice. I don't mind, because the list on the back is short.", name: "Helena M.", place: "Pasadena", dark: true },
    ],
    voices: [
      { name: "Chris A.", place: "Van Nuys", quote: "It sounds like a real roast, not a snack line.", seconds: 18, transcript: "I opened it in the car. The salt is on the shell, not dumped in the bottom. You crack one and it is loud, then the seed is mild. I went back and bought the case the same week." },
      { name: "Lina P.", place: "Silver Lake", quote: "The twelve-bag box is the one I reorder.", seconds: 14, transcript: "I used to buy whatever was on the gas station shelf. These stay fresh because the bag actually seals. The twelve-pack is what I send my brother." },
    ],
  },
  unsalted: {
    reviews: [
      { quote: "No salt, and it still tastes like something. That is rare.", name: "Andre K.", place: "Los Feliz" },
      { quote: "I eat them by the handful after a run. Nothing chalky, nothing dusty.", name: "Nora E.", place: "Amazon", dark: true },
      { quote: "The shell opens clean. The seed is the flavor. I didn't think I would like an unsalted bag.", name: "Samir D.", place: "Studio City" },
      { quote: "We put a bowl out at the office. They go before the salted ones, which surprised everyone.", name: "Ruth C.", place: "Downtown", dark: true },
    ],
    voices: [
      { name: "Maya G.", place: "Echo Park", quote: "It tastes like the seed, which is the point.", seconds: 16, transcript: "I switched off salted for a month. These don't taste flat. The roast is there. You just don't get the salt hit at the end, and I like that better at night." },
      { name: "Owen B.", place: "Pasadena", quote: "Four bags is the right amount for us.", seconds: 12, transcript: "One bag disappears. Four is what we keep in the pantry. They don't go soft if you close the seal." },
    ],
  },
  alpine: {
    reviews: [
      { quote: "Less salt than the blue bag, same crack. This is the one I take to work.", name: "Inez F.", place: "South Pasadena" },
      { quote: "A lighter hand. You can eat more of them without the thirst.", name: "Paul N.", place: "Amazon", dark: true },
      { quote: "The white bag looks plain and then the seed is the best one in the house.", name: "Cecilia R.", place: "Alhambra" },
      { quote: "I buy the pair. One for the kitchen, one for the car.", name: "Hank L.", place: "Glendale", dark: true },
      { quote: "Quiet salt. Loud crunch. That is the review.", name: "June A.", place: "Walmart" },
    ],
    voices: [
      { name: "Theo M.", place: "Highland Park", quote: "Alpine is the one I can eat slowly.", seconds: 15, transcript: "The regular salted bag I finish too fast. This one I actually taste. The salt is barely there and the seed is sweet. Six bags lasts us about three weeks." },
      { name: "Asha V.", place: "Monrovia", quote: "It doesn't leave salt on your fingers.", seconds: 11, transcript: "I read on the couch. I don't want salt on the pages. This bag doesn't shed the way the cheap ones do." },
    ],
  },
  jumbo: {
    reviews: [
      { quote: "The seed is actually bigger. You notice it on the first crack.", name: "Diego S.", place: "San Fernando" },
      { quote: "Worth it for the size. The roast is the same as the small bag, which is what I wanted.", name: "Claire H.", place: "Amazon", dark: true },
      { quote: "Five bags on the shelf and they don't sit there long.", name: "Ben Y.", place: "Burbank" },
      { quote: "Striped, fat, and not oily. I was tired of bags that shine.", name: "Marisol Q.", place: "Sylmar", dark: true },
    ],
    voices: [
      { name: "Greg P.", place: "North Hollywood", quote: "Jumbo is a different bite.", seconds: 17, transcript: "I thought jumbo was just marketing. It isn't. The shell is longer, the seed is bigger, and it still tastes roasted instead of fried. I get five at a time now." },
      { name: "Nina K.", place: "Eagle Rock", quote: "Two bags is my usual.", seconds: 10, transcript: "One for me, one for the house. They go in the same week if I only buy one." },
    ],
  },
  "salted-jumbo": {
    reviews: [
      { quote: "Big seed, real salt. This replaced the ballpark bag in our house.", name: "Luis M.", place: "Downey" },
      { quote: "The ten-bag box is the move if you already know you like them.", name: "Erin W.", place: "Amazon", dark: true },
      { quote: "Salt on the outside. The inside stays clean. I keep checking, and it keeps being true.", name: "Farah J.", place: "Torrance" },
      { quote: "Crunch you can hear across the room. Not embarrassed to say I like that.", name: "Tomás G.", place: "Long Beach", dark: true },
      { quote: "Bought three to try. Ordered ten the next day.", name: "Kelly S.", place: "Walmart" },
    ],
    voices: [
      { name: "Andre L.", place: "Inglewood", quote: "This is the game-day bag.", seconds: 13, transcript: "We put two bowls out for the game. The jumbo salted ones are gone before halftime. The ten-pack means I stop making extra trips." },
      { name: "Sofia R.", place: "Culver City", quote: "Three bags is the test. Ten is the habit.", seconds: 12, transcript: "I always tell people to start with three. If you like a loud seed, you will want the box." },
    ],
  },
  "dill-pickle": {
    reviews: [
      { quote: "It tastes like a pickle and still tastes like a sunflower. I didn't think both could be true.", name: "Hannah B.", place: "Los Feliz" },
      { quote: "Dill is there. It doesn't taste like powder. Six bags was not too many.", name: "Chris D.", place: "Amazon", dark: true },
      { quote: "The tang hits, then the seed. Addicting in a normal way.", name: "Leah K.", place: "Atwater" },
      { quote: "I was skeptical of a flavored bag from a brand I liked plain. This one earned it.", name: "Omar S.", place: "Silver Lake", dark: true },
    ],
    voices: [
      { name: "Jill F.", place: "Pasadena", quote: "Pickle, but not a costume.", seconds: 16, transcript: "A lot of pickle snacks taste like the dust at the bottom. This is dill and a little acid on a seed that still cracks. I bought three, then six." },
      { name: "Pete N.", place: "Glendale", quote: "My brother stole the second bag.", seconds: 9, transcript: "I opened one to try. He finished it. I hid the other two." },
    ],
  },
  "creamy-ranch": {
    reviews: [
      { quote: "Garlic and herbs, not a white coating. The seed is still the loud part.", name: "Megan A.", place: "Sherman Oaks" },
      { quote: "Ranch people in my house fought over the last handful. Eight bags solved it.", name: "Ivan R.", place: "Amazon", dark: true },
      { quote: "Savory, not sweet. I can eat them with a beer or with nothing.", name: "Tessa L.", place: "Studio City" },
      { quote: "Two bags is a weekend. That is the honest review.", name: "Noah P.", place: "Burbank", dark: true },
    ],
    voices: [
      { name: "Carla M.", place: "Encino", quote: "It smells like ranch and eats like a seed.", seconds: 14, transcript: "I opened the bag and it smelled like the dip, but the bite is still a sunflower. Not soggy. Not candy. I keep eight in the garage fridge." },
      { name: "Eli S.", place: "Hollywood", quote: "Two is the right first order.", seconds: 11, transcript: "Don't start with a case if you have never had their ranch. Two bags will tell you. They told me yes." },
    ],
  },
  "chili-pineapple": {
    reviews: [
      { quote: "Heat first, pineapple after. It doesn't taste like candy.", name: "Rosa V.", place: "Boyle Heights" },
      { quote: "The dozen is for parties. Three is for a weeknight. Both disappeared.", name: "Adam C.", place: "Amazon", dark: true },
      { quote: "I expected it to be too sweet. The chili keeps it honest.", name: "Gina P.", place: "Echo Park" },
      { quote: "A strange flavor that became the one I reach for.", name: "Leo H.", place: "Los Feliz", dark: true },
      { quote: "Bright, warm, and still a loud crack. That combination is hard.", name: "Amelia K.", place: "Walmart" },
    ],
    voices: [
      { name: "Marisol T.", place: "Montebello", quote: "The pineapple shows up late, which is right.", seconds: 15, transcript: "You crack it and get chili. A second later the pineapple is there. It never turns into a gummy coating. I bought the dozen for a birthday and people asked what they were." },
      { name: "Jon E.", place: "Highland Park", quote: "Three bags was the sampler. I wanted more.", seconds: 10, transcript: "One bag is a tease on this flavor. Three lets you decide. I decided." },
    ],
  },
  "chili-lime": {
    reviews: [
      { quote: "Lime on the front, chili behind it. No sugar doing the work.", name: "Camila R.", place: "East LA" },
      { quote: "Four bags is the sweet spot. Nine if you already know.", name: "Derek J.", place: "Amazon", dark: true },
      { quote: "Tastes like a taco topping that learned manners.", name: "Sonia P.", place: "Alhambra" },
      { quote: "Bright enough to wake you up. Not so hot you regret it.", name: "Will F.", place: "Pasadena", dark: true },
    ],
    voices: [
      { name: "Lucia A.", place: "El Sereno", quote: "This is the afternoon bag.", seconds: 13, transcript: "Salty, lime, a little heat. I eat them instead of chips. The four-pack lives in the pantry and I don't have to think about it." },
      { name: "Matt S.", place: "Glendale", quote: "Nine bags sounds like a lot until Friday.", seconds: 12, transcript: "We had people over. The chili lime was the bowl that emptied first. I reordered the nine." },
    ],
  },
  "alfredo-garlic": {
    reviews: [
      { quote: "Roasted garlic, not garlic powder screaming. I ate the bag standing at the counter.", name: "Bianca L.", place: "Los Feliz" },
      { quote: "Savory in a way sunflower seeds usually aren't. Seven bags was the right call.", name: "Hugh M.", place: "Amazon", dark: true },
      { quote: "It tastes like dinner started early. Weird compliment. Accurate.", name: "Anika D.", place: "Silver Lake" },
      { quote: "Three bags let my roommates try it. They each wanted their own after.", name: "Chris P.", place: "Koreatown", dark: true },
    ],
    voices: [
      { name: "Rachel N.", place: "Atwater", quote: "Garlic, then the seed, then more garlic.", seconds: 14, transcript: "The flavor is in the shell and again when you get to the seed. It isn't a sauce. The bag still pours. I buy seven so I'm not back at the store every week." },
      { name: "Omar V.", place: "Eagle Rock", quote: "Start with three if garlic people live with you.", seconds: 11, transcript: "One bag will be gone before you form an opinion. Three is the real try." },
    ],
  },
  pumpkin: {
    reviews: [
      { quote: "A different seed, the same care. Flat, green, salty, done.", name: "Evelyn C.", place: "South Pasadena" },
      { quote: "Not oily. Not bitter. Five bags and I still want them.", name: "Patrick L.", place: "Amazon", dark: true },
      { quote: "I buy pumpkin seeds for the mineral taste. These keep it and add a real roast.", name: "Nadia F.", place: "Pasadena" },
      { quote: "The three-pack is how I found them. The five-pack is how I keep them.", name: "Joel R.", place: "Arcadia", dark: true },
      { quote: "Crunch is shorter and richer than a sunflower. I like having both in the house.", name: "Iris M.", place: "Walmart" },
    ],
    voices: [
      { name: "Helen S.", place: "San Marino", quote: "They taste roasted, not roasted-and-forgotten.", seconds: 16, transcript: "A lot of pumpkin seeds taste like they sat in a bin. These taste like someone watched the pan. Salt is enough. I don't want a flavor on a pepita." },
      { name: "Gabe T.", place: "Alhambra", quote: "Five bags is the reorder.", seconds: 9, transcript: "Three got us through a week. Five is the number I actually stick to." },
    ],
  },
};
