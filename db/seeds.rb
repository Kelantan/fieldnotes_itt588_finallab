documents = [
  {
    title: "Designing for the climate we already have",
    url: "https://www.epa.gov/green-infrastructure",
    content: "A practical guide to climate adaptation in cities, from shade and cooling corridors to resilient public spaces. It explores how landscape design and community knowledge can help neighborhoods prepare for heat and flooding."
  },
  {
    title: "The quiet case for urban gardens",
    url: "https://en.wikipedia.org/wiki/Community_gardening",
    content: "Community gardens do more than grow vegetables. They create shared green space, support pollinators, improve access to fresh food, and give neighbors a place to learn together. A look at small-scale urban agriculture and local stewardship."
  },
  {
    title: "A field guide to useful design systems",
    url: "https://design-system.service.gov.uk/",
    content: "A design system is most useful when it helps teams make consistent decisions. This field guide covers accessible components, clear documentation, design tokens, and ways to make a system adapt as a product grows."
  },
  {
    title: "Open source is a practice of care",
    url: "https://opensource.guide/",
    content: "Healthy open source projects are built through maintenance, documentation, and thoughtful community norms. Practical ideas for welcoming contributors, setting sustainable project boundaries, and recognizing invisible work."
  },
  {
    title: "What makes a neighborhood walkable?",
    url: "https://www.epa.gov/smartgrowth",
    content: "Walkability depends on safe crossings, connected sidewalks, nearby destinations, shade, and the feeling that people belong in public space. This overview explains how street design shapes everyday access and neighborhood life."
  },
  {
    title: "A beginner’s guide to search relevance",
    url: "https://www.elastic.co/docs/reference/elasticsearch/index-settings/similarity",
    content: "Information retrieval turns a query into a ranked list of useful documents. Learn how tokenization, inverse document frequency, term weighting, and cosine similarity work together to find relevant results in a small text collection."
  },
  {
    title: "Repair cafes and the circular city",
    url: "https://www.repaircafe.org/en/",
    content: "Repair cafes bring people together to fix household items instead of throwing them away. These local workshops build practical skills, reduce waste, and help communities imagine a more circular approach to everyday materials."
  },
  {
    title: "Small steps toward a calmer web",
    url: "https://www.nngroup.com/articles/ten-usability-heuristics/",
    content: "A calmer web favors useful links, humane defaults, readable pages, and tools that respect attention. Notes on making digital products more focused, accessible, and considerate of the people who use them."
  }
]

documents.each do |attributes|
  Document.find_or_initialize_by(url: attributes[:url]).update!(attributes)
end
