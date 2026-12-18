---
# UNF concept work as a campaign case study (2026-10-27, his call): it
# replaces the unlisted /UNF/ page (live 2026-10-23, 3a37d04), which now
# redirects here. Spec pieces for the UNF Student Social Media Marketing
# Intern application (LinkedIn job 4459430862); never posted, so no results
# section and no post frames (they would show the Devsign8 handle).
# Sources for every claim, all in C:\dev\UNF:
#   - brand, palette, social audit: UNF-Brand-Guide.md (unfc.ca, 2026-10-09)
#   - type scale, margins, seams, scrims: reports/Social carousel typography layout.md
#   - contrast ratios: computed with the WCAG 2.2 formula (2026-10-27)
#   - photos: carousel frames from his iPhone and DJI Osmo Pocket footage
#     (assets/carousel/frames); poster photo is UNF's VR Lab, About page image 14
#   - build steps: scripts/ and scripts/jsx/ headers
# Redesigned in two parts, the trip story in his words (Jayson, 2026-12-17). Trip photos: frames from his own videos.
# Caption keywords: docs/research/2026-12-17-unf-caption-keywords.md. Type sizes off the page too (2026-12-17).
# Contrast ratios, source lists and the previous/next links taken off the page (Jayson, 2026-12-17). Links:
#   - https://unfc.ca/
#   - https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html
#   - https://practicaltypography.com/headings.html
#   - https://www.nngroup.com/articles/text-over-images/
#   - https://www.kapwing.com/resources/instagrams-new-grid-layout-size-and-dimensions-2025/
title: "UNF: Innovation flows here"
shortTitle: "UNF concepts"
summary: "A carousel and a campus poster in UNF's new brand. Both also come as short-form videos: a Reel and my animated poster."
seoTitle: "UNF Concept Carousel and Poster"
description: "Concept work in the University of Niagara Falls Canada brand: a seamless Instagram carousel and a graduate poster, each animated. Not official UNF content."
intro: "I made an Instagram carousel and a poster for campus screens in UNF's new brand, then animated both."
category: "Concept campaign"
cats:
  - "social"
  - "print"
tags:
  - "Instagram"
  - "Carousel"
  - "Digital signage"
  - "Motion design"
cover: "../../assets/projects/social-unf-cover.webp"
typeCovers:
  print:
    src: "../../assets/projects/unf-grad-poster.webp"
    alt: "UNF graduate poster: a student in a VR headset under the headline Step inside your master's."
coverAlt: "Carousel slide one: a child in silhouette inside the Niagara Power Station light show, white Flow Lines sweeping past, under the headline This building changed the world."
role: "Research, design and animation"
client: "Concept / spec work, not official UNF content."
year: "2026"
tools:
  - "Illustrator"
  - "Photoshop"
  - "After Effects"
featured: false
order: 68
pager: false
campaign:
  heading: "The brief"
  idea: "UNF had just launched a new brand, Innovation flows here. I made a carousel and a poster to show I can follow a brand's rules and still tell a story."
  type: "Concept work, not official UNF content"
  deliverables: ["Seamless carousel", "Carousel in motion", "Campus screen poster", "Animated poster", "Captions and keywords"]
  hero:
    kind: carousel
    artboard: "../../assets/projects/unf-carousel-artboard.webp"
    panels: 5
    caption: "One 5400 × 1350 artboard, cut into 5 panels of 1080 × 1350: swipe it as it would run on Instagram."
    alt: "Five UNF carousel slides on one artboard, joined by white flowing lines: This building changed the world; built in 1905 on alternating current; 101 years of turning the Falls into power; today the water flows in light; and the UNF campus with Innovation flows here, it always has, and an Explore programs button."
  sections:
    - part:
        title: "The carousel"
        lede: "Five slides for Instagram that tell one story."
      heading: "The idea"
      body:
        - "UNF's new brand is about Niagara Falls, but none of their latest posts talked about it. That gap gave me my idea."
        - "I looked through my videos from our family trip to Niagara Falls, where we did different tours and attractions. My best pick was the Niagara Power Station, where my son played with the light show."
        - "It links the Falls to UNF's line: Innovation flows here."
      visual:
        kind: gallery
        items:
          - { src: "../../assets/projects/unf-trip-station.webp", alt: "The stone front of the Niagara Parks Power Station, with yellow flowers in front.", note: "The power station" }
          - { src: "../../assets/projects/unf-trip-show.webp", alt: "A child seen from behind, in silhouette, as light pours down the walls of the station like a waterfall.", note: "Inside the light show" }
          - { src: "../../assets/projects/unf-trip-son.webp", alt: "A child seen from behind, hands on hips, on a floor covered in streaks of coloured light.", note: "My son, watching it" }
    - heading: "The story"
      body:
        - "I gave each slide one job, so every swipe moves the story forward."
      visual:
        kind: gallery
        viewer: true
        items:
          - { src: "../../assets/projects/unf-slide-1.webp", alt: "Slide one: This building changed the world.", note: "1. Make people ask how" }
          - { src: "../../assets/projects/unf-slide-2.webp", alt: "Slide two: Built in 1905 on Tesla's big idea, alternating current. AC carried the Falls' power for miles.", note: "2. Answer the question" }
          - { src: "../../assets/projects/unf-slide-3.webp", alt: "Slide three: 101 years of turning the Falls into power.", note: "3. Show how much it mattered" }
          - { src: "../../assets/projects/unf-slide-4.webp", alt: "Slide four: Since 2021. Today, the water flows in light.", note: "4. Bring it to today" }
          - { src: "../../assets/projects/unf-slide-5.webp", alt: "Slide five: Study minutes from where it started. Innovation flows here. It always has.", note: "5. Connect it to UNF" }
    - heading: "The design"
      body:
        - "I used Falls Cyan, one of UNF's own colours, to make the key words stand out. It's hard to read on their blue when it's small, so I kept it for the big, bold words and used white for the rest."
        - "Headlines go from Regular to Bold, because the eye goes to the bold part first. I kept the words big for small screens, and away from the edges that Instagram trims on the profile grid."
        - "The Flow Lines run across all five slides and pass behind my son and the building. They lead you to the next slide."
        - "I worked out each step by hand first. Then I used scripts for the steps that repeat, like spacing the lines and timing the animation."
      visual:
        kind: table
        caption: "How I used each colour pair"
        columns: ["Pair", "How I used it"]
        rows:
          - ["White on UNF Blue", "Any text"]
          - ["Falls Cyan on UNF Blue", "Large bold words only"]
          - ["Falls Cyan on deep navy", "Big words on dark photos"]
          - ["Falls Cyan on white", "Never for text"]
    - heading: "The Reel"
      body:
        - "The motion had to help people read, not distract them. So the words come in first, from top to bottom, and the lines draw on last."
        - "Each line starts where it ended on the slide before, and every swipe lands on the beat. I built it in After Effects."
      visual:
        kind: video
        src: "/media/works/unf-follow-the-flow.mp4"
        title: "Follow the Flow: carousel in motion"
        ratio: "4 / 5"
    - part:
        title: "The poster"
        lede: "One message for the screens on campus."
      heading: "The idea"
      body:
        - "The poster has a different job. People walk past a campus screen, so the message has to be quick."
        - "I tried three ideas first, one for each location. They showed off the Flow Lines and the line Innovation flows here. They looked nice, but they didn't say anything important."
        - "So I chose something I'm excited about: my own master's program, the MA in Digital Media and Global Communications. The photo shows a student in UNF's VR Lab."
      visual:
        kind: gallery
        viewer: true
        items:
          - { src: "../../assets/projects/unf-poster-idea-a.webp", alt: "Poster idea one: the glowing neon U sign above the line Innovation flows here.", note: "Idea 1: the neon sign" }
          - { src: "../../assets/projects/unf-poster-idea-b.webp", alt: "Poster idea two: the UNF building above the line Innovation flows here.", note: "Idea 2: the campus" }
          - { src: "../../assets/projects/unf-poster-idea-c.webp", alt: "Poster idea three: a child in the light show above the line Innovation flows here.", note: "Idea 3: the light show" }
          - { src: "../../assets/projects/unf-grad-poster.webp", alt: "The final poster: a student in a VR headset with magenta flowing lines. Headline: Step inside your master's. MA in Digital Media and Global Communications, 18 months, intakes January, April, July and September, unfc.ca.", note: "Final: the VR Lab. Photo: University of Niagara Falls Canada." }
    - heading: "The animated poster"
      body:
        - "You read the headline first, then the program, the details and the button. The lines are magenta, the colour UNF uses for graduate studies."
        - "It moves like the carousel, so the two feel like one campaign. I reused the same scripts for the layout and the animation."
        - "It loops every 15 seconds without a jump. The campus version is silent. This one has music for social."
      visual:
        kind: video
        src: "/media/works/unf-grad-poster-motion.mp4"
        title: "Step inside your master's: animated poster"
        ratio: "9 / 16"
        loop: true
    - part:
        title: "The words"
        lede: "A planned caption for each piece."
      heading: "Captions and keywords"
      body:
        - "A good caption uses the words people already search for, so I checked Google's search suggestions for Canada."
        - "The carousel leads with Niagara Falls power station. The poster leads with master's in digital media. Each caption ends with one thing to do."
      visual:
        kind: table
        caption: "Planned captions"
        columns: ["Piece", "Caption"]
        rows:
          - ["Carousel", "This Niagara Falls power station changed the world. Swipe to see how it went from making power to hosting a light show. Explore programs at University of Niagara Falls Canada: link in bio. #NiagaraFalls #UNF #InnovationFlowsHere"]
          - ["Poster", "Thinking about a master's in digital media in Canada? UNF's MA in Digital Media and Global Communications takes 18 months. Explore the program: link in bio. #DigitalMedia #GradSchool #UNF"]
---
