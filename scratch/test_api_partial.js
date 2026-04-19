
async function test() {
    const name = "Jon";
    const response = await fetch(`https://anapioficeandfire.com/api/characters?name=${encodeURIComponent(name)}`);
    const data = await response.json();
    console.log("search results for 'Jon':", data.length);
    if (data.length > 0) console.log("First result name:", data[0].name);
}
test();
