export interface Article {
  slug: string;
  title: string;
  summary: string;
  publishedAt: string;
  readTime: string;
  bodyHtml: string;
}

export const articles: Article[] = [
  {
    slug: "humpty-dumpty-risk-management",
    title: "Humpty Dumpty: A Cautionary Tale of Risk Management and Recovery Planning",
    summary: "When all the king's horses and all the king's men couldn't put Humpty together again, it revealed a critical gap in disaster recovery protocols. This analysis examines what went wrong and how modern organisations can avoid similar catastrophic failures.",
    publishedAt: "2024-01-15",
    readTime: "6 min read",
    bodyHtml: `
      <h2>The Incident</h2>
      <p>On a day like any other, Humpty Dumpty—a prominent egg-shaped executive—took his customary seat atop the great wall. What followed would become one of history's most studied corporate disasters.</p>

      <blockquote>"Humpty Dumpty sat on a wall, Humpty Dumpty had a great fall."</blockquote>

      <p>The fall itself, while dramatic, was not the true failure. The real catastrophe lay in the response that followed—a response that would expose fundamental weaknesses in the kingdom's emergency protocols.</p>

      <h2>The Response Failure</h2>
      <p>When word reached the palace, the King mobilized his entire cavalry and infantry. All the king's horses and all the king's men rushed to the scene. Yet despite this massive deployment of resources, the recovery effort failed completely.</p>

      <p>This raises critical questions:</p>
      <ul>
        <li><strong>Why horses?</strong> Equine responders, while impressive in number, lack the fine motor skills required for delicate reconstruction work.</li>
        <li><strong>Training gaps:</strong> There is no evidence that the king's men had received any trauma response or reconstruction training.</li>
        <li><strong>No specialist engagement:</strong> Where were the craftsmen, the surgeons, the adhesive specialists?</li>
      </ul>

      <h2>Lessons for Modern Organisations</h2>
      <p>The Humpty Dumpty incident teaches us that disaster recovery is not about throwing resources at a problem—it's about having the <em>right</em> resources, properly trained, with clear protocols.</p>

      <h3>Key Takeaways</h3>
      <ol>
        <li><strong>Risk assessment:</strong> If your executives insist on sitting on walls, conduct proper height assessments and install safety barriers.</li>
        <li><strong>Matched response:</strong> Ensure your emergency response capabilities match the actual risks you face.</li>
        <li><strong>Prevention over cure:</strong> Sometimes, no amount of post-incident response can undo the damage. Invest in prevention.</li>
      </ol>

      <p>The kingdom's failure to reconstitute Humpty Dumpty remains a stark reminder: in crisis management, the time to prepare is before the fall, not after.</p>
    `
  },
  {
    slug: "jack-jill-water-infrastructure",
    title: "Jack and Jill: When Water Infrastructure Projects Go Uphill",
    summary: "A deep dive into the ill-fated water procurement mission that left one stakeholder with a broken crown and another tumbling after. What can we learn about project planning and safety protocols?",
    publishedAt: "2024-02-08",
    readTime: "5 min read",
    bodyHtml: `
      <h2>Project Overview</h2>
      <p>The project seemed straightforward: ascend a hill, collect water from a well, return safely. Jack was appointed project lead, with Jill assigned as his operational partner. What could possibly go wrong?</p>

      <blockquote>"Jack and Jill went up the hill to fetch a pail of water. Jack fell down and broke his crown, and Jill came tumbling after."</blockquote>

      <p>As it turned out, quite a lot.</p>

      <h2>Project Failures Analysis</h2>

      <h3>1. Terrain Assessment</h3>
      <p>There is no evidence that a proper terrain risk assessment was conducted prior to the mission. Hills, by their very nature, present elevation hazards. The steeper the gradient, the greater the fall risk. Basic due diligence would have identified this.</p>

      <h3>2. Equipment Selection</h3>
      <p>A single pail for two operatives? This suggests either:</p>
      <ul>
        <li>Inadequate resource allocation</li>
        <li>Poor capacity planning</li>
        <li>A deliberate cost-cutting measure that compromised safety</li>
      </ul>

      <h3>3. The Cascade Effect</h3>
      <p>Perhaps most troubling is the cascade failure pattern. When Jack fell, Jill "came tumbling after." This suggests a lack of independent safety protocols—Jill's fate was directly tied to Jack's, with no circuit breaker in place.</p>

      <h2>Recommendations</h2>
      <p>For organisations undertaking similar water infrastructure projects, we recommend:</p>

      <ol>
        <li><strong>Conduct terrain surveys</strong> before any hill-based operations</li>
        <li><strong>Install handrails</strong> or other safety infrastructure on frequently used routes</li>
        <li><strong>Implement buddy system protocols</strong> that include independent safety measures, not shared risk exposure</li>
        <li><strong>Consider modern alternatives:</strong> Gravity-fed water systems, pumps, or simply relocating the well to lower ground</li>
      </ol>

      <p>The tragedy of Jack and Jill reminds us that even simple projects require proper planning, risk assessment, and safety protocols.</p>
    `
  },
  {
    slug: "three-little-pigs-architecture",
    title: "The Three Little Pigs: A Study in Architectural Decision-Making Under Pressure",
    summary: "When a disruptive market force (wolf) threatened three startups (pigs), only one had built infrastructure robust enough to survive. An examination of technical debt, corner-cutting, and the true cost of 'moving fast and breaking things.'",
    publishedAt: "2024-03-22",
    readTime: "7 min read",
    bodyHtml: `
      <h2>Market Context</h2>
      <p>Three pig entrepreneurs, having recently departed from their parent's farm, each established independent housing operations. Each took a fundamentally different approach to infrastructure, with dramatically different outcomes.</p>

      <h2>Competitor Analysis</h2>

      <h3>Pig One: The Straw Architecture</h3>
      <p>The first pig opted for a straw-based structure. The reasoning was sound from a certain perspective:</p>
      <ul>
        <li>Minimal upfront investment</li>
        <li>Rapid time-to-market</li>
        <li>Low material costs</li>
      </ul>

      <p>However, this "move fast and break things" approach failed to account for external threat vectors. When the wolf applied sustained respiratory force ("huffed and puffed"), the entire structure collapsed instantly.</p>

      <h3>Pig Two: The Stick Framework</h3>
      <p>The second pig chose a middle path: stick construction. While marginally more robust than straw, this architecture shared the same fundamental weakness—insufficient resistance to concentrated competitive pressure.</p>

      <blockquote>"Not by the hair of my chinny-chin-chin," said the pig, demonstrating admirable but ultimately futile confidence in inadequate infrastructure.</blockquote>

      <h3>Pig Three: The Brick Foundation</h3>
      <p>The third pig invested significantly more time and resources in brick construction. While competitors mocked the slow development cycle, this pig understood a fundamental truth: <strong>sustainable infrastructure cannot be rushed.</strong></p>

      <p>When the wolf arrived, the brick structure held. The wolf's attempts to "blow the house down" failed completely. The attacker was eventually forced to attempt a chimney-based infiltration strategy, which the pig neutralised through thermal countermeasures (boiling water).</p>

      <h2>Key Insights</h2>

      <ol>
        <li><strong>Technical debt is real:</strong> The time "saved" by pigs one and two was ultimately worthless—they lost everything.</li>
        <li><strong>Threat modeling matters:</strong> All three pigs knew wolves existed. Only one planned for that eventuality.</li>
        <li><strong>Build for resilience:</strong> In uncertain markets, robust architecture is not a luxury—it's survival.</li>
      </ol>

      <p>The story of the three pigs remains the definitive case study in why "it works on my machine" is not an acceptable infrastructure standard.</p>
    `
  },
  {
    slug: "old-macdonald-farm-operations",
    title: "Old MacDonald's Farm: Scaling Operations While Maintaining Quality Across Diverse Product Lines",
    summary: "With a cow here and a pig there, Old MacDonald built a diversified agricultural empire. But how did he manage such operational complexity while keeping every animal—and customer—happy?",
    publishedAt: "2024-04-10",
    readTime: "8 min read",
    bodyHtml: `
      <h2>The MacDonald Model</h2>
      <p>Old MacDonald's farm (E-I-E-I-O) represents one of history's most successful diversified agricultural operations. Unlike competitors who specialised in single livestock categories, MacDonald pursued a radical multi-species strategy.</p>

      <blockquote>"Old MacDonald had a farm, E-I-E-I-O. And on his farm he had a cow, E-I-E-I-O. With a moo-moo here and a moo-moo there..."</blockquote>

      <h2>Operational Complexity</h2>
      <p>Consider the scope of MacDonald's operation:</p>

      <ul>
        <li><strong>Cows</strong> — requiring daily milking, specific feed, large pasture allocation</li>
        <li><strong>Pigs</strong> — different housing, feeding, and waste management requirements</li>
        <li><strong>Chickens</strong> — egg collection, predator protection, climate control</li>
        <li><strong>Horses</strong> — exercise needs, veterinary care, equipment maintenance</li>
        <li><strong>Sheep</strong> — seasonal shearing, flock management, grazing rotation</li>
      </ul>

      <p>Each species represents not just a revenue stream, but a distinct operational domain with unique requirements, timelines, and expertise needs.</p>

      <h2>Success Factors</h2>

      <h3>1. Process Standardisation</h3>
      <p>Note the rhythmic consistency in MacDonald's operational reporting: "E-I-E-I-O." This standardised cadence suggests deeply embedded process discipline. Every animal gets its acknowledgment, every output ("moo-moo," "oink-oink") is documented.</p>

      <h3>2. Quality Monitoring</h3>
      <p>MacDonald's famous approach—"here a moo, there a moo, everywhere a moo-moo"—indicates a comprehensive quality monitoring system. Animal welfare is tracked across all locations, not just at central facilities.</p>

      <h3>3. Scalable Systems</h3>
      <p>The farm's apparent ability to continuously add new species suggests modular operational design. When a new animal type is introduced, the existing framework ("E-I-E-I-O") accommodates it seamlessly.</p>

      <h2>Lessons for Modern Businesses</h2>

      <ol>
        <li><strong>Diversification requires systems:</strong> You can't manage complexity through heroics alone—you need repeatable processes.</li>
        <li><strong>Standardise the framework, customise the details:</strong> Every animal is different, but the operational rhythm is consistent.</li>
        <li><strong>Monitor everywhere:</strong> "Here," "there," and "everywhere" monitoring prevents localised problems from becoming systemic failures.</li>
      </ol>

      <p>Old MacDonald's enduring success proves that operational excellence isn't about simplicity—it's about managing complexity with discipline, consistency, and a really catchy reporting framework.</p>
    `
  }
];

export function getArticleBySlug(slug: string): Article | undefined {
  return articles.find(article => article.slug === slug);
}
