---
title: How does your phone know where you are indoors, where GPS can't reach?
seoTitle: "How does my phone know my location indoors?"
description: Indoors, your phone leans on the Wi-Fi networks and cell towers around it, matched against a huge map of where those signals are. GPS is only part of the answer.
published: 2027-01-02
topic: Phones
tags:
  - phones
  - privacy
boxTitle: Better indoor location, less oversharing
relatedReels:
  - which-way-is-up
forParents:
  - "When you need a good location indoors, leave Wi-Fi on. Your phone uses nearby networks, not only the one you're on."
  - "On Android, go to Settings > Location > Location Services. Turn on Google Location Accuracy, Wi-Fi scanning and Bluetooth scanning."
  - "Give your exact location only to apps that need it, like maps, ride-hailing and delivery."
  - "For weather and shopping apps, choose approximate location."
  - "For most apps, choose \"While Using the App\" (iPhone) or \"Allow only while using the app\" (Android), not \"Always\"."
  - "In an emergency, call for help even if Location is off. iPhone and Android can still share your location with emergency services."
faq:
  - q: How does my phone know where I am without GPS?
    a: It uses the wireless signals around you as landmarks. Apple says Location Services uses information from cellular, Wi-Fi, GPS and Bluetooth, and Google says Android's Location Accuracy uses Wi-Fi access points, cell towers and GPS, plus sensors like the accelerometer. Your phone sees which networks are nearby and checks them against a crowd-sourced database of where those networks are.
  - q: Why is my phone's location wrong inside buildings?
    a: GPS needs a clear view of the satellites. GPS.gov lists buildings, bridges, trees and "indoor or underground use" as common reasons GPS accuracy gets worse, and Apple says walls and roofs can block the line of sight. Indoors, your phone falls back on Wi-Fi and cell networks, so turning Wi-Fi or Wi-Fi scanning off can make the location less accurate.
  - q: Does Apple or Google know which Wi-Fi networks are near my home?
    a: Yes, that's how the database is built. Apple says iPhones periodically send the locations of nearby Wi-Fi hotspots and cell towers to Apple, stored with encryption and in a way that "doesn't personally identify you." Google says it collects similar data with temporary, rotating identifiers that aren't tied to a person or account, and only when Location Accuracy is on.
sources:
  - GPS.gov, GPS Accuracy | https://www.gps.gov/gps-accuracy
  - Apple, About privacy and Location Services in iOS, iPadOS, and watchOS | https://support.apple.com/en-us/102515
  - Apple, Turn Location Services and GPS on or off on your iPhone, iPad, or iPod touch | https://support.apple.com/en-us/102647
  - Google, Manage your Android device's location settings | https://support.google.com/android/answer/3467281
  - Google, Manage location permissions for apps | https://support.google.com/android/answer/6179507
---
You might think the blue dot on your phone's map comes from satellites. Outdoors, a lot of it does. But inside a mall, an office or your own kitchen, GPS often can't get through. What your phone uses instead is the Wi-Fi around you.

Every Wi-Fi network nearby works like a landmark. Your phone notices which ones are around, and Apple or Google look them up in a giant map of where those networks are. Both companies describe it in terms of the networks nearby, not only the one you're connected to.

## Why doesn't GPS work well indoors?

GPS needs a clear view of the sky, and walls and roofs get in the way. [GPS.gov](https://www.gps.gov/gps-accuracy), the US government's GPS site, says smartphones are typically accurate to within about 16 feet (4.9 meters) "under open sky," and that "their accuracy worsens near buildings, bridges, and trees."

Its list of the most common reasons GPS accuracy gets worse includes:

- **Blocked signals:** "buildings, bridges, trees, etc."
- **Being inside:** "indoor or underground use."
- **Bouncing signals:** signals "reflected off buildings or walls," which GPS.gov calls multipath.

[Apple puts it the same way](https://support.apple.com/en-us/102515): "Walls, vehicle roofs, tall buildings, mountains, and other obstructions can block line of sight to GPS satellites." When that happens, Apple says, "your device uses Wi-Fi or cellular networks to determine your position until the GPS satellites are visible again."

## So what does the phone use instead?

It uses the radio signals that are already all around you: Wi-Fi networks, cell towers and, in some places, Bluetooth.

:::diagram indoor-location-signals
Walls and roofs block GPS, so indoors your phone works out where it is from Wi-Fi, cell towers and Bluetooth.
:::

[Apple says](https://support.apple.com/en-us/102515) Location Services uses "information from cellular, Wi-Fi, Global Positioning System (GPS) networks, and Bluetooth to determine your location." For Bluetooth, Apple says it "interacts with iBeacons," small beacons that can mark out an area. On another page, Apple says Location Services combines GPS and Bluetooth with "crowd-sourced Wi-Fi hotspots and cellular towers" to work out where your device is.

[Google says](https://support.google.com/android/answer/3467281) the same about Android. Its Location Accuracy feature "uses information from wireless signals, such as Wi-Fi access points, cellular network towers, and GPS," along with the phone's own sensors: the accelerometer, barometer and gyroscope. Google says this matters most "in areas where GPS may be unavailable or obscured, such as indoors or near large buildings."

Here's a detail that surprises people. [Apple says](https://support.apple.com/en-us/102647) GPS and cellular location are only on iPhone and on iPad models with cellular. So when a Wi-Fi-only iPad shows where you are, it's working from Wi-Fi.

## How do companies know where every Wi-Fi network is?

Phones tell them. The map is crowd-sourced, built from phones reporting what they see.

[Apple says](https://support.apple.com/en-us/102515) that with Location Services on, your iPhone will "periodically send the geo-tagged locations of nearby Wi-Fi hotspots and cell towers to Apple." In other words, when your phone knows where it is, it notes which networks it can see there. Later, a phone that can't get GPS can look at the same networks and work backward to a location.

Note the word "nearby." Both Apple and Google describe this in terms of the networks around you, not just the one you're connected to. On Android, the setting is literally called [Wi-Fi scanning](https://support.google.com/android/answer/3467281): it lets your device "scan for nearby Wi-Fi access points or Bluetooth devices" so apps can "get better location info."

## Is that data anonymous?

Both companies say it isn't tied to you.

- **Apple:** [Apple says](https://support.apple.com/en-us/102515) the crowd-sourced location data it gathers "is stored with encryption and doesn't personally identify you."
- **Google:** [Google says](https://support.google.com/android/answer/3467281) it uses "randomly-assigned, temporary, rotating identifiers that aren't associated with a specific person or account," and that when Location Accuracy is off, Google collects no Location Accuracy data.

If you own a Wi-Fi network and don't want it in Apple's map, [Apple says](https://support.apple.com/en-us/102515) you can add "_nomap" to the end of the network's name. This doesn't work for hidden networks.

## Which settings affect location indoors?

The ones that let your phone use Wi-Fi and cell signals. Turn them off and indoor location usually gets worse. [Google warns](https://support.google.com/android/answer/3467281) that "if you turn off Location Accuracy, apps may not be able to get your device's precise location."

- **iPhone:** go to **Settings > Privacy & Security > Location Services**, [according to Apple](https://support.apple.com/en-us/102515). Keep Wi-Fi on when you want a good location indoors, since Apple's system relies on it when GPS can't see the sky.
- **Android 12 and newer:** open **Settings > Location > Location Services**. Tap **Google Location Accuracy** and turn **Improve Location Accuracy** on or off. On the same screen, you can turn **Wi-Fi scanning** and **Bluetooth scanning** on or off, [Google says](https://support.google.com/android/answer/3467281).
- **Android 11 and older:** the same settings are under **Settings > Location > Advanced**.

Menus can differ a little between phone makers and software versions.

:::tip
If your map keeps putting you in the wrong room, or the wrong building, check that Wi-Fi is turned on. On Android, also check that Wi-Fi scanning is on.
:::

## Which apps should get your exact location?

Only the ones that really need it. Both iPhone and Android let you share an approximate location instead, app by app.

:::stat 3 km²
is roughly the area an Android app sees when you give it only approximate location, [according to Google](https://support.google.com/android/answer/6179507): "an area about 3 square kilometers," a little over a square mile.
:::

Maps, ride-hailing, delivery and "find my" apps need your exact spot. A weather app or a store app usually doesn't.

- **iPhone:** go to **Settings > Privacy & Security > Location Services**, tap an app, and turn **Precise Location** on or off. With it off, [Apple says](https://support.apple.com/en-us/102647) "you only share your approximate location with the selected app." On the same screen, pick **Never**, **Ask Next Time Or When I Share**, **While Using the App** or **Always**.
- **Android:** touch and hold the app's icon, then tap **App info > Permissions > Location**, [Google says](https://support.google.com/android/answer/6179507). Choose **Allow all the time**, **Allow only while using the app**, **Ask every time** or **Don't allow**, then switch **Use precise location** on or off.

For most apps, "while using the app" is plenty. Apple describes **Always** as allowing "access to your location even when the app is in the background."

## What about emergency calls?

Your phone can still send your location when you call for help, even with Location turned off. [Apple says](https://support.apple.com/en-us/102515) that "for safety purposes," your iPhone's location "may be used when you place an emergency call," even if Location Services is off. [Google says](https://support.google.com/android/answer/3467281) that on Android, "Emergency location services or your mobile carrier can still automatically send your device's location" to responders "when you call or text an emergency number."

:::warning
Setting up a phone for a parent? Think twice before switching off Wi-Fi or Location Accuracy for them. It can make maps less accurate indoors, and it's easy to forget you did it.
:::
