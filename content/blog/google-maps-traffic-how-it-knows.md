---
title: How does Google Maps know there's a traffic jam ahead?
seoTitle: "How does Google Maps know about traffic?"
description: Mostly from other people's phones. Phones with location turned on send Google speed and location data, and when many of them slow down on one road, that road turns red.
published: 2027-01-02
topic: Phones
tags:
  - phones
  - cars
  - privacy
boxTitle: Traffic on your phone, in 4 steps
forParents:
  - "To see traffic, tap the layers button in Google Maps and turn on Traffic. Green means no delays, orange some traffic, red delays."
  - "To warn other drivers while navigating, tap the + sign, then Add a report. Flag a crash, speed trap, slowdown or lane closure."
  - "To stop sharing on Android, go to Settings > Location. Turn off Use location, or turn off Improve Location Accuracy."
  - "To stop sharing with Apple Maps, go to Settings > Privacy & Security > Location Services > System Services. Turn off Routing & Traffic."
faq:
  - q: How does Google Maps get its traffic information?
    a: Much of it comes from phones. Google has said that when people turn on location in Google Maps, their phones send "anonymous bits of data" about how fast they're moving, and combining thousands of phones gives a picture of live traffic. Google mixes this with historical traffic patterns for each road and with incident reports from drivers.
  - q: Can Google Maps be fooled into showing a fake traffic jam?
    a: Yes, at least once. In 2020, Berlin artist Simon Weckert pulled 99 smartphones in a handcart through a nearly empty street, and Google Maps turned that street from green to red. Google said it appreciated "seeing creative uses of Google Maps like this as it helps us make maps work better over time."
  - q: How accurate are Google Maps arrival times?
    a: Google said in 2020 that its arrival time predictions "have been consistently accurate for over 97% of trips." Working with DeepMind, it said it improved the accuracy of real-time arrival times by up to 50% in cities such as Taichung. The estimates combine live traffic with historical patterns for each road.
sources:
  - Google, The bright side of sitting in traffic, crowdsourcing road congestion data (2009) | https://googleblog.blogspot.com/2009/08/bright-side-of-sitting-in-traffic.html
  - Google, Google Maps 101, how AI helps predict traffic and determine routes (2020) | https://blog.google/products/maps/google-maps-101-how-ai-helps-predict-traffic-and-determine-routes/
  - Google DeepMind, Traffic prediction with advanced graph neural networks (2020) | https://deepmind.google/discover/blog/traffic-prediction-with-advanced-graph-neural-networks/
  - Google, New ways to report driving incidents on Google Maps (2019) | https://blog.google/products/maps/new-ways-report-driving-incidents-google-maps/
  - Google Maps Help, Use layers to find places, traffic, terrain, biking and transit | https://support.google.com/maps/answer/3093389
  - Google, How Google uses location information | https://policies.google.com/technologies/location-data
  - Google Account Help, Manage your Android device's location settings | https://support.google.com/accounts/answer/3467281
  - Apple, Apple Maps and privacy | https://www.apple.com/legal/privacy/data/en/apple-maps/
  - Apple, About privacy and Location Services in iOS, iPadOS and watchOS | https://support.apple.com/en-us/102515
  - Simon Weckert, Google Maps Hacks (2020) | http://www.simonweckert.com/googlemapshacks.html
  - ABC News, Artist tricks Google Maps into recording traffic jam with 99 cellphones and a wagon (2020) | https://www.goodmorningamerica.com/news/story/artist-tricks-google-maps-recording-traffic-jam-99-68754956
---
The red line on your map usually doesn't come from a traffic camera or a helicopter. A lot of it comes from the phones in the other cars. When many phones on the same road all slow to a crawl, Google Maps sees it and colors the road red.

Your phone is probably part of it too. Here's how it works, how one artist fooled it with a cart full of phones, and how to see traffic, report a crash, and control what your phone shares.

## Where does Google Maps get traffic information?

Much of it comes from phones with location turned on. Google explained the idea in a [2009 blog post](https://googleblog.blogspot.com/2009/08/bright-side-of-sitting-in-traffic.html), when it expanded its traffic map to all US highways and main roads. When you turn on location in Google Maps, Google wrote, "your phone sends anonymous bits of data back to Google describing how fast you're moving."

:::diagram maps-traffic-colors
Speeds from many phones color the map. Past patterns for that road turn them into an arrival time.
:::

One phone doesn't tell Google much. But Google said that when it combines your speed "with the speed of other phones on the road, across thousands of phones moving around a city at any given time," it gets "a pretty good picture of live traffic conditions." So if hundreds of phones on a highway are suddenly moving at walking pace, that stretch of road shows up as a jam.

In its [2020 explainer](https://blog.google/products/maps/google-maps-101-how-ai-helps-predict-traffic-and-determine-routes/), Google describes the same idea more briefly: "aggregate location data can be used to understand traffic conditions on roads all over the world." Aggregate means the data from many phones pooled together.

## Is the location data really anonymous?

Google says it takes steps to make it hard to trace, but the details it has published are limited. In the [2009 post](https://googleblog.blogspot.com/2009/08/bright-side-of-sitting-in-traffic.html), Google said it only uses "anonymous speed and location information to calculate traffic conditions," and only when you've chosen to turn on location services. It also said two more things:

- **It blends phones together.** "When a lot of people are reporting data from the same area, we combine their data together to make it hard to tell one phone from another."
- **It cuts off the ends of each trip.** Google said it finds "the start and end points of every trip and permanently delete[s] that data," so nobody can see where an anonymous car came from or went.

That post is from 2009, and Google hasn't published a newer step-by-step version. Its current [location policy page](https://policies.google.com/technologies/location-data) says Google uses "anonymized and pseudonymized location information to help enhance people's privacy" and that "anonymized information generally cannot be associated with any individual." Note the word "generally". Google doesn't promise more than that, so we won't either.

## How does Google predict how long my trip will take?

It combines what's happening now with what usually happens on that road at that time. [Google says](https://blog.google/products/maps/google-maps-101-how-ai-helps-predict-traffic-and-determine-routes/) that Maps "analyzes historical traffic patterns for roads over time," then combines "this database of historical traffic patterns with live traffic conditions" to predict what traffic will look like along your route.

:::stat 97%
of trips had consistently accurate arrival time predictions in Google Maps, [Google said in 2020](https://blog.google/products/maps/google-maps-101-how-ai-helps-predict-traffic-and-determine-routes/).
:::

That same year, Google worked with DeepMind, its AI research lab, to do better. [DeepMind says](https://deepmind.google/discover/blog/traffic-prediction-with-advanced-graph-neural-networks/) the system splits roads into "Supersegments", stretches of neighboring road "that share significant traffic volume," and uses a type of AI called a graph neural network. In plain terms, it treats the road network like a web of connected pieces, so a slowdown on one road can help predict slowdowns on the roads that feed into it. DeepMind says this improved the accuracy of real-time arrival times "by up to 50%" in some places, with gains "ranging from 16% in London and Copenhagen to 51% in Taichung City."

History isn't always a good guide. [Google says](https://blog.google/products/maps/google-maps-101-how-ai-helps-predict-traffic-and-determine-routes/) it saw "up to a 50 percent decrease in worldwide traffic when lockdowns started in early 2020," so it changed its models to give more weight to traffic patterns "from the last two to four weeks."

## Do drivers' reports matter too?

Yes. Phones can tell Google that cars are slow, but not why. [Google says](https://blog.google/products/maps/google-maps-101-how-ai-helps-predict-traffic-and-determine-routes/) that "incident reports from drivers let Google Maps quickly show if a road or lane is closed." In 2019, [Google added](https://blog.google/products/maps/new-ways-report-driving-incidents-google-maps/) ways to report construction, lane closures, disabled vehicles and objects on the road, on top of crashes, speed traps and slowdowns.

Google also uses official information. It says "authoritative data lets Google Maps know about speed limits, tolls, or if certain roads are restricted."

## Can you fool Google Maps with a wagon of phones?

Someone did. In 2020, Berlin artist Simon Weckert [put 99 second-hand smartphones in a handcart](http://www.simonweckert.com/googlemapshacks.html) and pulled it through the streets of Berlin. [ABC News reported](https://www.goodmorningamerica.com/news/story/artist-tricks-google-maps-recording-traffic-jam-99-68754956) that Google Maps turned the road from green to red, signaling a jam, even though the street was nearly empty. As Weckert put it on his project page, "it is possible to turn a green street red which has an impact in the physical world."

Google took it in good humor. A spokesperson told ABC News the company appreciated "seeing creative uses of Google Maps like this as it helps us make maps work better over time."

The stunt is a neat way to see the system from the inside. Google Maps isn't watching the cars. It's watching the phones.

## How do I see traffic and report a problem?

Turning on the traffic layer takes a couple of taps. These steps come from [Google's help page](https://support.google.com/maps/answer/3093389).

- **On Android:** open Google Maps, tap the layers button in the top right, and choose **Traffic** under map details.
- **On a computer:** click **Layers** at the bottom left, then **More**, then **Traffic**.
- **Reading the colors:** green means "no traffic delays," orange means a "medium amount of traffic," and red means delays. Google says "the darker the red, the slower the speed of traffic on the road."
- **Reporting a crash or slowdown:** while navigating, [Google says](https://blog.google/products/maps/new-ways-report-driving-incidents-google-maps/) to "tap on the + sign and then on 'Add a report.'" Menus can differ by app version and country.

:::warning
Don't tap reports while you're driving. Let a passenger do it, or pull over first.
:::

## How do I control what my phone shares?

You control it through your phone's location settings. Turning location off also stops navigation from working, so most people leave it on and limit it instead.

- **Android, all location:** open **Settings**, tap **Location**, and turn **Use location** on or off, [Google says](https://support.google.com/accounts/answer/3467281).
- **Android, Google's location service:** on Android 12 and newer, go to **Settings > Location > Location Services > Location Accuracy** and turn off **Improve Location Accuracy**. Google says that when it's off, "no location or Location Accuracy data is collected by Google."
- **iPhone, per app:** [Apple says](https://support.apple.com/en-us/102515) you can turn Location Services on or off, and change each app's access, in **Settings > Privacy & Security > Location Services**. That's where you can limit the Google Maps app.
- **iPhone, Apple Maps traffic:** Apple also collects traffic data. [Apple says](https://www.apple.com/legal/privacy/data/en/apple-maps/) that with Location Services on, information about "routing, traffic, and nearby points of interest" is used "in an anonymous, aggregated form to improve Maps." To stop it, go to **Settings > Privacy & Security > Location Services > System Services** and turn off **Routing & Traffic**.
- **Google Timeline:** this is a separate setting that saves a personal history of where you've been. [Google says](https://policies.google.com/technologies/location-data) "Timeline is turned off by default," and you can review, edit and delete it at any time.

:::tip
If you want to keep live traffic working for everyone, including you, leave location on for your maps app only while you're using it.
:::
