---
title: Does holding a car key fob to your chin really make it reach farther?
seoTitle: "Does holding a key fob to your chin boost its range?"
description: Often, a little. The water in your head can couple with the fob's tiny antenna and steer its signal toward the car. Tests and a simulation found a real but modest effect.
published: 2027-01-02
topic: Everyday
tags:
  - cars
  - science
  - myths
boxTitle: Next time the car won't answer
forParents:
  - "Hold the key fob against your chin or the side of your head. Then press the button."
  - "If the car doesn't respond, turn the fob a little and try again. Simulations found the boost depends on which way it faces."
  - "Expect a small gain. One test found at least 20 meters (about 65 feet) of extra range."
  - "If your car unlocks without a button press, keep the key away from your front door."
  - "At night, keep that key in a signal-blocking pouch."
faq:
  - q: Does holding a car key to your head really increase its range?
    a: Often, yes, though by a modest amount. CarsGuide tested it on several cars and found it added at least 20 meters of range, and an electromagnetic simulation published on Siemens' Simcenter blog found the head raised the signal strength toward the car in certain orientations. A Keysight engineer who measured it found the chin mainly helps aim the signal rather than adding raw range.
  - q: Why does your head act like an antenna for a key fob?
    a: Your head is mostly water, which conducts electricity. A telecommunications expert at Queensland University of Technology told CarsGuide that pressing the fob to your head is "basically building a capacitor with the water content inside your head." The head picks up the fob's signal and helps send it out in a stronger beam toward the car.
  - q: What is a relay attack on a keyless car?
    a: It's a theft method for cars that unlock when the key is simply nearby. Thieves use two devices, one near your house to pick up the key's signal and one near the car to pass it along, so the car thinks its key is right there. Which? filmed a theft this way that took 18 seconds. A signal-blocking pouch, keeping keys away from doors and windows, or switching off keyless entry all help.
sources:
  - Siemens Simcenter blog (originally published by Altair), Digital debunking: using your head to extend your car remote range (2020) | https://blogs.sw.siemens.com/simcenter/digital-debunking-using-your-head-to-extend-your-car-remote-range/
  - CarsGuide, Mythbusters (2010) | https://www.carsguide.com.au/car-news/mythbusters-17974
  - Keysight, Range boosting a wireless car key | https://www.keysight.com/zz/en/assets/6123-1829/lessons/0083RangeBoostingaWirelessCarKey.html
  - The Naked Scientists, Does putting your car key to your head increase its range? (2015) | https://thenakedscientists.com/articles/questions/does-putting-your-car-key-your-head-increase-its-range
  - Linx Technologies via DigiKey, Understanding remote control and remote keyless entry | https://www.digikey.com/es/ptm/l/linx-technologies-inc/understanding-remote-control-and-remote-keyless-entry/tutorial?slide=3
  - BBC Science Focus, The simple trick thieves use to steal cars without the keys (and how to stop it) (2026) | https://www.sciencefocus.com/science/thieves-steal-cars-without-keys-2
  - Which?, Keyless car theft: why aren't car manufacturers doing more? (2020) | https://www.which.co.uk/news/article/keyless-car-theft-why-arent-car-manufacturers-doing-more-arVap4E7snru
---
You press the button on your car key from across the parking lot and nothing happens. Then you hold the key against your chin, press again, and the car beeps. It looks like a silly trick, but it often works, and engineers have tested why.

The short version: the water in your head seems to work with the key's small antenna, and it can steer more of the signal toward the car. Not every test agrees on how much it helps. Here's what's going on, how much it helps, and how thieves use a related trick on keyless cars.

## Does holding a key fob to your chin really make it reach farther?

Yes, usually by a modest amount. [CarsGuide tested it](https://www.carsguide.com.au/car-news/mythbusters-17974) on several cars and found it adds at least 20 meters to the remote's effective range.

:::stat 20 m
is the minimum extra range, about 65 feet, that [CarsGuide found](https://www.carsguide.com.au/car-news/mythbusters-17974) when it tested the head trick on several cars.
:::

The same article quotes Dr Karla Ziri-Castro, a telecommunications expert at Queensland University of Technology, who says she uses her head "all the time." Her verdict: "I've tried it on my crappy Corolla and it works."

An engineering simulation found the same thing. A team using electromagnetic simulation software, writing on [Siemens' Simcenter blog](https://blogs.sw.siemens.com/simcenter/digital-debunking-using-your-head-to-extend-your-car-remote-range/) (the post was originally published by Altair), modeled a 315 MHz key fob three ways: on its own, held out at arm's length by a human model, and held against the model's head. Adding the body increased the range, and holding the key to the head did best. Their conclusion: "It turns out this hack really does work!"

## Why would your head help a radio signal?

Your head is mostly water, and water conducts electricity, so pressed against the key it acts like part of the antenna. Dr Ziri-Castro explains it this way: "The human head acts an antenna because you are basically building a capacitor with the water content inside your head."

:::diagram key-fob-head
Pressed to your chin, the key couples its signal to your head, which helps send it on.
:::

A capacitor is two conductors close together with a thin gap between them. Here, the key's antenna is one side and the water in your head is the other. The radio signal crosses that gap, and your head, which is far bigger than the key, helps send it on.

The simulation on the [Simcenter blog](https://blogs.sw.siemens.com/simcenter/digital-debunking-using-your-head-to-extend-your-car-remote-range/) puts it the same way: "You capacitively couple the signal to your head, which is filled with fluids that act as a conductor for the signal." It also found the body made the signal "more directive." Instead of spreading evenly in every direction, more of it went forward toward the car.

## Is it really your head, or just the way you're holding the key?

Probably a bit of both, and experts don't fully agree. Keysight engineer Michael Kreger measured a wireless car key with a power meter at several distances. [Keysight reports](https://www.keysight.com/zz/en/assets/6123-1829/lessons/0083RangeBoostingaWirelessCarKey.html) that holding the key to your chin "does not actually increase the range," but it "can help to direct the signal in a more favorable direction."

That fits the simulation, which found the gain was strongest "in certain orientations." In other words, your head doesn't add power. It reshapes where the signal goes, and if more of it points at the car, the car hears it from farther away.

On [The Naked Scientists](https://thenakedscientists.com/articles/questions/does-putting-your-car-key-your-head-increase-its-range), tech investor Peter Cowley offered two possible reasons: your head or chest acting as a resonator at the key's frequency, or simply holding the key higher off the ground. He added that "there's no direct proof of either of those being correct."

## How does a car key fob send its signal?

When you press a button, the fob sends a short radio message that the car is listening for. In the US, [Linx Technologies explains](https://www.digikey.com/es/ptm/l/linx-technologies-inc/understanding-remote-control-and-remote-keyless-entry/tutorial?slide=3), the FCC has set aside the 260 to 470 MHz band for this kind of "command and control data." Europe uses a narrow band from 433.05 to 434.79 MHz, and designers usually pick the middle of it, 433.92 MHz.

Dr Ziri-Castro told CarsGuide that key fobs work at about 300 to 400 MHz, a lower frequency than mobile phones. They are also far weaker. As Cowley put it, "the transmitted power from a little keyless remote is massively less than mobile phones." That weak signal is why a little help from your head can make a difference.

## What's the best way to try the trick?

Hold the fob against your chin or the side of your head, then press the button. The simulation modeled the key held close to the head, so keep it right there rather than a few inches away.

- **Try a few angles.** The simulation found the boost depends on which way the key faces, so turn it a little if the first try fails.
- **Face the car.** The simulation found more of the signal went forward, toward the car, so it makes sense to face where you think it is.
- **Keep expectations modest.** One test found at least 20 meters of extra range. That can get you from the back of the lot to the middle, but not to the next street.

## Can thieves use the key's signal to steal a car?

Yes, if your car unlocks and starts without you pressing a button. The method is called a relay attack. [BBC Science Focus explains](https://www.sciencefocus.com/science/thieves-steal-cars-without-keys-2) that one thief stands near the house with a device that picks up the key's signal, and a partner near the car passes it along with a second device. The car unlocks as if the real key were there. The article notes this only affects cars with passive keyless entry, the kind you don't need to press a button for.

It can be fast. [Which?](https://www.which.co.uk/news/article/keyless-car-theft-why-arent-car-manufacturers-doing-more-arVap4E7snru) filmed a theft this way that took 18 seconds. It also reported that Germany's ADAC had found 230 cars that were open to the attack in January 2019.

## How do I protect a keyless car from a relay attack?

Stop the key from sending its signal when you're not using the car. These are the steps Which? and BBC Science Focus recommend:

- **Keep keys away from doors and windows.** [Which? says](https://www.which.co.uk/news/article/keyless-car-theft-why-arent-car-manufacturers-doing-more-arVap4E7snru) to keep all car keys away from doors and windows, which is where a thief's device outside would try to pick them up.
- **Use a signal-blocking pouch.** A Faraday bag or box is lined with conductive material that stops signals going in or out. Which? says to test it by checking the car stays locked with the key inside, and to get one for the spare key too.
- **Check for a sleeping key.** Some newer keys have motion sensors and stop sending when they sit still. Which? says they switch off after 2 to 15 minutes, depending on the carmaker.
- **Ask about turning keyless off.** Which? suggests asking your dealer what options suit your car. It reported that Mitsubishi, Nissan, Peugeot and Renault say owners can switch keyless functions off.

:::warning
BBC Science Focus says relay attacks only affect cars with passive keyless entry. If you're not sure whether yours has it, your car's manual or dealer can tell you.
:::
