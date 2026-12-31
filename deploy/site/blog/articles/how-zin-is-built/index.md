---
title: "ZIN, a fantasy total conversion of Hearts of Iron IV built with agents"
short: "A total conversion in development that turns the world of a novel into maps, realms, courts, armies, windows and creatures, built by coding agents and checked in the running game."
date: 2026-12-28
updated: 2026-12-31
kind: article
topic: Workflow
order: 10
next: agentic-modding-workflow
cover: cover.jpg
coverAlt: "A giant with a club beside a walled city and its harbour, in a scene set up in Hearts of Iron IV for ZIN"
---

ZIN is a total conversion of Hearts of Iron IV: a mod that replaces the world of the 1936 war with Aoaz, the fantasy setting of its author's novel. It is in development and not released.

A conversion of this size has to redo nearly everything the game ships with, from the province map to the political windows, and the game offers no test that says whether a mountain stops an army or a panel still works. Here the author draws the original maps, decides what belongs in the world and plays it, and coding agents do the building.

The mod consists of its own map with states and terrain, hundreds of realms with histories and focus trees, events, scripted windows for courts and council, unit types with 3D models and heroes, and generated art. One chat holds the plan and hands out bounded jobs. Agents write files, check them offline with [HOI4 Agent Tools](https://github.com/hoopsmc/hoi4-agent-tools), load the mod and repair what the game shows.

Passing checks have not been enough: the article includes faults that only the running game revealed. The counts and pictures describe development builds of December 2026, not a finished release.

## A giant beside the road

Look for the soldier with the spear behind the city. That is roughly the size of a man in Hearts of Iron IV. Now look at the fellow with the club. The scene was set up for a camera run in the game.

My favourite problem in this picture is the road. It passes the giant's foot and disappears into the woods. If I put a mountain across it, will your army go round?

**ZIN is my total conversion of Hearts of Iron IV. It is still in development and unreleased.** The world is Aoaz, the setting of my novel. Here it is from a little higher up.

::figure src="world.webp" alt="The yellow realm of Aenor and its neighbours around a sea, with long ridges on the right" caption="The political map in a running build of ZIN on 26 December. The lettering follows the land each realm holds."

I gave agents the job of building the mod. They wrote the map files and the rules of the courts, made pictures, put the armies on the map and loaded the result. I drew the original maps, decided what belonged in the world and played it. I have had to explain more than once what a mountain looks like.

Here is what is in the build of 27 December. I counted the entries in the files the game reads. The pictures on this page come from earlier builds, while the work was going on.

| What I counted | In the files |
| --- | --- |
| States with their own history | 2,623 |
| Realms on the roster | 579 |
| National focuses | 7,720 |
| Country and news events | 8,726 |
| Different window names in scripted interfaces | 62 |
| Unit types, including ships and individual heroes | 197 |

An event can run quietly in the background. A window can be the strip across the top of the screen, or a second version of a panel that opens over a tab. And a realm on that list can share a focus tree with its neighbours. The numbers tell you quite precisely how much material there is to get wrong.

::figure src="realm.webp" alt="Aenor selected in the realm picker, with a row of rulers above its history and a sunset over the water behind it" caption="The realm picker in the game on 23 December. Open Other realms on the right and the problem of fitting a world into a menu becomes apparent."

## The maps on my desk

The first files in October had a different name for the world. The mod got its name, ZIN, on 11 October. On the 15th there was a playable map. On the 17th I decided to go ahead with a full conversion. The next day the central sea got wider.

That last change is the sort of thing you ought to do early. A ship needs water, a port needs a coast and the lord who owns the port needs a reason to care about the land on the other side. Moving the coast after you have given him a navy is a fine way to find out how many files mention his port.

::figure src="coast.webp" alt="Harbour piers below a walled city, a river winding inland and a smaller settlement across the river" caption="A close view of the coast in a December test. You can see the individual piers. Whether a ship can use the port is a separate question for the map files."

My sheets had labels, ink marks and joins. The regions had to be cleaned and fitted together. An early version of [HOI4 Agent Tools](/blog/hoi4-agent-tools) took the cleaned picture, 5,120 by 2,560 pixels, and made the geography, provinces, states, regions and rivers in one map operation. The politics went in afterwards.

There was a harder problem with the blank parts. I knew who lived in a great many places. I had never had to decide what the ruler of each small country would do on a quiet Tuesday, or why you might want to play him for an evening.

In November I gave the agents room to invent. A proposed dynasty could fill a gap. It could also put somebody on a throne that belonged to a character in the book. So the notes for the world distinguish what is established from what somebody has proposed for the mod.

::figure src="town.webp" alt="A settlement lit up at night in the woods, with a road leading away through the hills" caption="A town in revolt, from a game test of ZIN's map scenes. The camera is close enough to see the light on the road."

## One chat keeps the plan

The [small mod we built from one sentence](/blog/agentic-modding-workflow) shows a single agent going from a plan to a running country. With ZIN the awkward bit is what happens on the next day, when somebody changes the meaning of a piece that another agent has already used.

One chat leads. It keeps the plan and breaks a job up where two people could work independently. Each agent gets a separate working copy in Git, with the files it is to change and a description of what I should be able to do afterwards.

::drawing name="branches" alt="The lead and the author agree on a plan. Three working copies start at the same revision. Map, script and art come back together for one game test." caption="A way of dividing up the work, using the sale of a lordship below as an example. The separate copies can all contain yesterday's working mod."

Take a focus that opens a decision on the map. The agent writing it needs a name for the decision, a rule for which states you may pick and an answer to what happens in the state you pick. Once those are agreed, somebody else can draw the icon. Neither has to wait for the other to finish.

The [modding kit](/blog/agentic-hoi4-modding-kit) gives the agents instructions and examples for jobs like these. ZIN also has a builder of its own. It reads descriptions of the realms, their focus trees and their rules, then writes the ordinary text files of a HOI4 mod.

::figure src="icons.webp" alt="Two rows of painted focus icons including a crown, scales, books and a castle" caption="Aenor's focus art on a reference sheet. The artist can see how much detail survives in a small gold frame before the tree is ready."

If two agents have changed the same generated file, choosing the prettier half of each is a waste of time. The next build would wipe out the repair. Their source changes have to fit together. Then the builder can write the file again.

There is one screen for the Windows game. While one copy gets its turn, other agents can look for broken references or draw a window from its files. The next chat reads which version was built, what somebody actually saw and the first thing still to try. That last line matters rather more than a long account of the day.

## A mountain has to stop an army

::figure src="ridge.mp4" alt="The camera moving along the snowy ridge of the Great Wall above a green valley" caption="The Great Wall of Aenor in the game. It is a mountain range. This flight was recorded for the camera, with the interface hidden."

My early complaint was that the tops of the mountains looked like tables. I wanted to be able to follow a ridge with my eye, down to a saddle and up the other side. The map work grew to include a continuous surface over a range. It comes down to meet the ground at the edges. At the foot it takes the colour of the land under it.

An army has a much simpler idea of a mountain. It stands in one province and needs to know whether it may step into the next. You can put a very convincing cliff between them and leave that step wide open.

Take Hirolon, the country of the giants. There is a road into the basin through a pass in the northwest. The map also had a lovely short way in from the southeast. It went straight through the mountains.

::drawing name="pass" alt="Eleven provinces along the giants' road. The pass between 8726 and 8875 stays open. The short crossing between 9589 and 9638 is closed." caption="The road in the map files, straightened out here. Each dot is a province. The red cross is where an old link in the railway file used to cross the rim."

A script takes all the provinces of the basin and lists each place where one touches a province outside. There are 38 such borders. It marks 37 impassable. The remaining pair, 8726 and 8875, has to carry the road. HOI4 keeps that part of the supply network in a file called `railways.txt`, even in a world of giants.

Now ask for a route from outside to inside, and back. Did it go through the pass? Take the pass out of the calculation and ask again. **This time finding a route is a failure.** That second question catches a shortcut even if the first route happened to go the right way.

The files passed that check. The next job is to send an army there in the game.

::figure src="snow.webp" size="text" alt="White mountain country joins the southern desert on a political map" caption="A fault I found in the game. The white well into the hot south is the problem. A perfectly connected map can look like this."

I had another objection to the mountains. I could see permanent snow in the hot south. The relief had passed its checks. Nobody had asked the checker where a snow line made sense.

The white could get there twice. A terrain cell could be marked as permanent snow, and an earlier pass over the picture had mixed ice into the colour of the ground. Changing the terrain alone could leave a white mountain. Now the generator also looks for cold, bright colour on high ground in the south. It leaves pixels shared with the sea or a lake alone. I want to see the same place again in the game before I call that fixed.

## Taking a window apart

The Rune Table starts with an idea I could draw on paper. Put three signs on a stone. The first says what you do, the second how you do it and the third what you pay.

::pair left="rune-sketch.webp" leftAlt="A painted stone wheel with a sword, signs, objects on a shelf and writing on scraps of parchment" leftLabel="The idea" right="stone.webp" rightAlt="The same wooden desk with bare stone sockets, blank parchments and an empty shelf" rightLabel="The background texture" caption="The target picture was drawn in ChatGPT. On the right is the background made from it for ZIN. Almost everything you would want to click has gone."

A painted sword is a nuisance when the player hasn't got a sword. So the first job was to get rid of it. The same went for the things on the shelf, the writing on the paper and the gold signs. A script took bare wood, parchment and stone from the picture to fill the holes.

That left room for the game. The builder knows where the centre of each stone lies. It puts a button there for a sign you own. Click the sign and it fills the next free place in the circle. An empty hollow takes its place on the rim. Click the sign in the circle to take it back.

::figure src="winterbrand.webp" alt="An offline preview of the full Rune Table with a glowing sword, three signs in the circle and objects on the left shelf" caption="A preview made from the window files, with the sword Winterbrand in the middle. It lets us try a busy table before anyone has acquired all these things in a campaign."

The first plan made the table 760 pixels high. On a screen 720 pixels high you would have had to guess what was on the button at the bottom. The working panel is 1,120 by 608, leaving room above for the top bar. The builder writes the layout in a `.gui` file. A separate script decides which parts you can see and what a click does.

::figure src="table.webp" alt="The Rune Table open over a running campaign. Two signs are available on the rim, the first place glows and the shelves are empty." caption="The game on 26 December, after a click on the top bar. Compare the shelf with the preview. In this campaign the realm knows only two signs."

One combination is Fire, Wind, Blood. It makes Burning Sky. The script takes 6,000 men when you send it against a land. It gives the wind a 17 percent chance of turning the fire back on a land you control. A reader of the script can find the price. A player needs a chance to understand it before pressing the button.

::pair left="fire.webp" leftAlt="A red patch of burning land following the river behind a city" leftLabel="Burning" right="ash.webp" rightAlt="Grey ground with dark scars and a settlement in the centre" rightLabel="Burnt" caption="Two ground effects called directly in a game test with HOI4 Script Extender. These shots show what a burning state and a burnt state look like."

[HOI4 Script Extender](/blog/hoi4-script-extender) gives the mod commands for effects like these. Calling one directly saves a great deal of waiting. It also skips the very part that a person at the Rune Table cares about. Did I hit the place I picked, did I lose the men and can I do it again tomorrow?

## The dragon had a spare leg

The reference picture is a good place to decide how long the tail should be. It is a poor place to count the feet on the far side.

::pair left="wings.webp" leftAlt="The original brown dragon with its wings spread against a light background" leftLabel="The reference picture" right="poses.webp" rightAlt="Nine views from the exported motions, from flight and banking to landing, roaring and rising" rightLabel="The moving model, sampled" caption="The picture supplied for ZIN's flying dragon and a replay of the exported model with its early brown skin. Both are outside the game."

Tripo made the mesh, the surface of the animal, and the picture wrapped round it. When the body was turned over there were three hind legs. One was short. A script cut away the extra leg, closed the hole and kept the matching pair of claws.

The mouth needed the opposite operation. The snout had to come apart so the lower jaw could turn on a hinge. Open it and you can see the palate, teeth and tongue. Attach a point to the moving jaw assembly and the game has somewhere to start the flame.

::pair left="ochre.webp" leftAlt="The brown dragon's head and a view of its wings" leftLabel="The first skin" right="ember.webp" rightAlt="The same two views with dark scales, a bright eye and red light in the wings" rightLabel="The ember skin" caption="A material comparison on the same model. Follow the back edge of the wing. The shape stays the same."

Scripts gave the dragon a skeleton with 35 joints and wrote eight animation clips. The attack lasts two seconds. At 0.60 seconds an event starts the breath at the mouth. Send the dragon back to idle half a second into the attack and you can have a sound model, a working flame and a dragon that never breathes fire.

The replay read back 578 frames from the exported clips. That lets an agent measure how close the feet come to the floor on landing. It says little about how the dragon will look against snow with a flag, a road and a soldier under it.

::figure src="giant.webp" alt="A giant with a fish club stands beside a walled town on the shore, far taller than its towers" caption="The same question for another creature, in the running game. Beside a walled town you see at once how large the giant is, and whether its colours hold against the forest."

ZIN used its own scripts for this work. We are moving the 3D work over to [HOI4 Blender Tools](/blog/hoi4-blender-tools). For a new unit, that article shows how to open the files and inspect what the game gets. For the pictures that go with a unit, including its little sign in a menu, see [HOI4 Imagegen](/blog/hoi4-imagegen).

## Selling a seat at court

Aenor has 321 focuses in the December build. You can get that number up very quickly if the reward for completing every other focus is five percent stability. Here is the sort of thing I want instead.

The king needs money. His court is magnificent and expensive. One way to raise cash is to sell public offices. The buyer will be a good deal more interested in collecting the dues than in looking after the place. Which of your lands can you afford to do that to?

::figure src="court.webp" size="text" alt="The Golden Court at the top of an Aenor branch, with a crown, temple and scales on the paths below it" caption="Part of Aenor's tree in the game on 23 December. The sale is on another branch. This is how much of a large tree a player sees at once."

An agent writes a description of a focus in Aenor's tree. ZIN's focus compiler turns it into the focus itself, the text to display and the events it calls. It checks the links between focuses. The icon has to exist, the words have to fit under it and the player needs to know which other branch will close.

After The Gold Way you can take **The Sale of Offices** or **Audit the Royal Treasury**. Take the audit and a ledger arrives. You can make the accounts public or keep them in the royal archive. You also find out about a bill for horses and another for iron.

::drawing name="seat" alt="Two branches from The Gold Way. Selling opens a decision that changes both the selected state and the treasury, then puts a limit on the next sale." caption="Click through the sale. The amounts here come from the focus and decision scripts in the December build. You can also click a box to go straight to it."

Take the sale and the focus sets a flag on Aenor. A decision called Sell a Seat looks for that flag. It shows you lands in the marches that you own and control. The capital is out. So is a land where somebody has already bought the office.

Each sale brings in 100 gold, up to the treasury limit, and costs the land a building slot. There is a wait of 120 days before another sale, anywhere in the realm. That distinction between *here* and *anywhere* does quite a bit of work.

:::sides caption="Two flags from the same decision. The first is inside the block for the selected state. The second runs back in the country."
```hoi4 On the state
set_state_flag = zin_aenor_seat_sold
```
```hoi4 On Aenor
set_country_flag = {
  flag = zin_aenor_seat_wait
  value = 1 days = 120
}
```
:::

This is called **scope**. A line of HOI4 script always has a subject. Put the wait on the land instead and you could go round the country selling a different office every day. Put the record of the sale on the country and the decision has lost the name of the place that paid.

## The same mistake 106 times

::figure src="ents.webp" alt="Four tree people with bark skin and branches for crowns walk through a misty forest beside a river" caption="The walking woods as a painting from ZIN's chronicle. In the campaign a wood stands in a state, and the decision asks who owns that state."

In the log of that run one message appeared 106 times. In Kilinti, a land of walking woods, a decision needed to know who owned the place where the wood stood. The game said that `is_owned_by` expected a state and had been given a country.

An agent can group those lines and open the one place in the decision that produced them. Then it can look for other decisions that ask the same question. The important part of the next run is to bring the wood back into play. A quiet log in a campaign where nobody gets far enough to take the decision is easy to arrange by accident.

::figure src="storm.mp4" alt="Lightning strikes beside the river near a city and stones fly into the air" caption="Lightning called for a camera test in ZIN. A quick way to inspect an effect is to ask the game for it now. Finding out how often it happens in a campaign takes longer."

[HOI4 Live Tools](/blog/hoi4-live-tools) lets an agent work with the running game. It can mark the end of the error log before a test, read what the game added and keep pictures of what changed. For the Windows shots here we also used a separate test program. It can start a particular realm and ask the game for a scene.

In the run that gave us the Rune Table picture, the first attempt to check that the game was paused failed. The program couldn't find a campaign on the screen. Later it could. It read the game hour, waited two seconds and read it again. The two readings agreed and the clock was stopped. After a spell of running, the next pair agreed too, 24 game hours later.

::figure src="tabs.webp" size="small" alt="Gathering Dark and Wars Waged pressed against the sloping gold sides of two tabs" caption="A detail from a game screenshot I sent back. The two titles on the right are fighting the frame."

A machine can tell that a label is inside a rectangle. Look at the corners of those tabs. The space you can write in is narrower at the top than it is at the bottom. And on the division screen the vertical gold rule goes straight through the first letter of a whole column.

::figure src="stats.webp" size="small" alt="Division statistics on three wooden panels. The left edge of the text lies on top of the gold border." caption="Another fault in the game. Read down the left edge of Combat Stats. Shortening the longest word would do nothing for the others."

This changed what I ask to see. Put real names in the rows, keep the frame in the picture and show the window at the size I use. If a number can change, show it before and after the click. For something that has to survive a save, write the value down, load the save and compare it.

On 27 December all 82 tests in one group for models and warfare passed. The combined build still failed eleven groups of checks. One of them found a single picture attached to 320 events. I can well imagine being sick of it by the second winter.

::figure src="ledger.webp" size="text" alt="Two men facing each other across a tall pile of ledgers in a candlelit hall" caption="The art for The Auditors' Ledger in Aenor. Eight events in the built mod use it. The list the artists worked from accounts for seven."

Even the smaller number under that picture is worth checking. One more story used the same painting. Count the assignments on the original art list and you miss it. Count the references in the event files after everybody's work has gone in and you catch it.

## Where I would start

There were 77 days between the first map files and the December build counted here. In the Rune Table run alone, 236 seconds went by before the test program reported the game loaded. That is why I want to see a drawing of a window as soon as somebody proposes it.

To try it yourself, give the agent one bad idea a king might have. I would start with the sale of an office.

1. Get [HOI4 Agentic Setup](https://hoi4factory.app/downloads) and use it to prepare a mod folder for your AI client. The [Setup article](/blog/hoi4-agentic-setup) shows what goes into the folder.
2. Pick a country you already play. Ask for one decision that gives the country political power and takes a building slot from a state you choose. Ask to see the eligible states before the agent writes it.
3. Start the game. Pick the state where losing a slot hurts most. Sell the office. Look at that state and the one next door, then save and load.

There is one more thing I would do. Play until I need that building slot. If I can still remember the name of the place where I sold it, the agent and I have made a decent start.
