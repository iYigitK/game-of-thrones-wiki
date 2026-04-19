
async function test() {
    const name = "Jon Snow";
    const response = await fetch(`https://anapioficeandfire.com/api/characters?name=${encodeURIComponent(name)}`);
    const data = await response.json();
    console.log(JSON.stringify(data, null, 2));
}
test();
