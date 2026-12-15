const adjectives = ["Quiet", "Clever", "Brave", "Gentle", "Curious", "Calm", "Swift", "Bright", "Kind", "Lucky"];
const animals = ["Otter", "Fox", "Panda", "Owl", "Tiger", "Koala", "Dolphin", "Yak", "Falcon", "Rabbit"];

const pick = (list) => list[Math.floor(Math.random() * list.length)];

// Makes a random hidden name such as "Quiet Otter".
export function randomAlias() {
  return `${pick(adjectives)} ${pick(animals)}`;
}
