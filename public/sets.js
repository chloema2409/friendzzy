// These samples are copied to each browser's own library on its first visit.
export function starterSets() {
  const build = (title, cover, rows) => ({
    id: 'sample-' + cover, title, cover, updated: Date.now() - (cover + 1) * 60000,
    questions: rows.map(([text, correct, ...answers]) => ({ text, answers, correct }))
  })
  return [
    build('Space Explorers', 0, [
      ['Which planet is called the Red Planet?', 1, 'Venus', 'Mars', 'Jupiter', 'Mercury'],
      ['What is the name of our galaxy?', 0, 'The Milky Way', 'Andromeda', 'Whirlpool', 'Sombrero'],
      ['Which planet is closest to the Sun?', 3, 'Mars', 'Neptune', 'Earth', 'Mercury'],
      ['What is the largest planet in our solar system?', 2, 'Uranus', 'Saturn', 'Jupiter', 'Earth'],
      ['Which of these is a star?', 2, 'The Moon', 'Pluto', 'The Sun', 'Mars'],
      ['About how long does Earth take to orbit the Sun?', 1, '24 hours', '365 days', '28 days', '10 years'],
      ['What keeps the Moon in orbit around Earth?', 0, 'Gravity', 'Wind', 'Sunlight', 'Electricity'],
      ['How many planets orbit the Sun?', 3, 'Five', 'Six', 'Seven', 'Eight'],
      ['What do we call a group of stars that forms a pattern in the sky?', 0, 'Constellation', 'Comet', 'Meteor', 'Nebula'],
      ['Which planet is famous for its bright, wide rings?', 1, 'Venus', 'Saturn', 'Mars', 'Mercury']
    ]),
    build('Animal Kingdom', 1, [
      ['Which animal is the fastest runner on land?', 2, 'Lion', 'Horse', 'Cheetah', 'Tiger'],
      ['What is a baby kangaroo called?', 1, 'Cub', 'Joey', 'Calf', 'Pup'],
      ['Which animal has three hearts?', 0, 'Octopus', 'Dolphin', 'Eagle', 'Cat'],
      ['Which of these mammals lays eggs?', 3, 'Koala', 'Panda', 'Penguin', 'Platypus'],
      ['What is a group of lions called?', 0, 'Pride', 'Herd', 'Pod', 'Flock'],
      ['Which animal is the largest on Earth?', 2, 'Giraffe', 'African elephant', 'Blue whale', 'Whale shark'],
      ['How many legs does a spider have?', 1, 'Six', 'Eight', 'Ten', 'Twelve'],
      ['Which bird can fly backwards?', 0, 'Hummingbird', 'Eagle', 'Swan', 'Ostrich'],
      ['What do giant pandas mainly eat?', 1, 'Fish', 'Bamboo', 'Eucalyptus', 'Insects'],
      ['Which animal builds dams in rivers?', 3, 'Bear', 'Badger', 'Turtle', 'Beaver'],
      ['What does a caterpillar turn into?', 2, 'Bee', 'Frog', 'Butterfly or moth', 'Dragonfly'],
      ['Which of these animals is a reptile?', 1, 'Salamander', 'Crocodile', 'Toad', 'Shark']
    ]),
    build('World Geography', 2, [
      ['Mount Fuji is in which country?', 2, 'India', 'Italy', 'Japan', 'Indonesia'],
      ['Which ocean is the largest?', 3, 'Indian', 'Atlantic', 'Arctic', 'Pacific'],
      ['What is the capital of Australia?', 1, 'Melbourne', 'Canberra', 'Sydney', 'Perth'],
      ['On which continent is the Sahara Desert?', 0, 'Africa', 'Europe', 'Asia', 'South America'],
      ['Which river flows through London?', 2, 'Nile', 'Amazon', 'Thames', 'Rhine'],
      ['Which continent is home to the South Pole?', 3, 'Europe', 'Australia', 'Asia', 'Antarctica'],
      ['Which country is shaped like a boot?', 0, 'Italy', 'Spain', 'Norway', 'Brazil'],
      ['In which city would you find the Eiffel Tower?', 1, 'Berlin', 'Paris', 'Rome', 'Madrid']
    ])
  ]
}
