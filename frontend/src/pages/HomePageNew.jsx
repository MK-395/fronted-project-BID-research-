import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { SearchBar } from "../components/SearchBarNew";
import { ResearchCard } from "../components/ResearchCardNew";
import { TrendingUp, Database, Users, ArrowRight, Microscope } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from "recharts";
import styles from "../styles/HomePage.module.css";

export function HomePage() {
  const [searchQuery, setSearchQuery] = useState("");

  const [researchList, setResearchList] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fetch Research
  useEffect(() => {
    fetch("http://localhost:4000/api/research")
      .then((res) => res.json())
      .then((data) => {
        setResearchList(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error fetching research:", err);
        setLoading(false);
      });

    // Fetch Categories
    fetch("http://localhost:4000/api/categories")
        .then(res => res.json())
        .then(data => {
            if (Array.isArray(data)) {
                 // Initialize chips with "All" + fetched categories
                 // But wait, CategoryChips likely takes a simple array. 
                 // We will adapt the data format.
                 // The component expects { id: 'all', label: 'All Research' } format or similar?
                 // Let's check mockData structure but assuming standard array of strings or objects.
                 // Actually looking at line 127: categories={categories}.
                 // references `../lib/mockData`.
                 setCategories(data);
            }
        })
        .catch(err => console.error("Error fetching categories", err));
  }, []);

  // Adapt fetched categories for chips
  // Assuming CategoryChips expects array of objects with id/label or just strings?
  // Let's look at `../lib/mockData` or usage. 
  // Usage: <CategoryChips categories={categories} ... />
  // I'll assume I should format it to match what CategoryChips expects.
  // For now let's just create the list for the chips.
  // const categoryChipsData = [
  //     { id: 'all', label: 'All Research' },
  //     ...categories.map(cat => ({ id: cat.name, label: cat.name })) // Assuming Name is what we want
  // ];

  // Filter research based on search query
  const filteredResearch = researchList.filter((research) => {
    const matchesSearch =
      searchQuery === "" ||
      research.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      research.abstract.toLowerCase().includes(searchQuery.toLowerCase()) ||
      research.authors.some((author) =>
        author.toLowerCase().includes(searchQuery.toLowerCase())
      ) ||
      research.tags.some((tag) =>
        tag.toLowerCase().includes(searchQuery.toLowerCase())
      );

    return matchesSearch;
  });

  // Show only 3 cards initially on home page
  const highlightedResearch = filteredResearch.slice(0, 3);

  // Data for about section chart
  const researchGrowthData = [
    { year: '2020', papers: 150 },
    { year: '2021', papers: 320 },
    { year: '2022', papers: 580 },
    { year: '2023', papers: 890 },
    { year: '2024', papers: 1245 },
  ];

  // Data for stats section chart
  const categoryDistributionData = categories.map(cat => {
      // Calculate count from researchList
      const count = researchList.filter(r => r.category === cat.name).length;
      return { category: cat.name, count };
  });

  const heroHighlights = [
    { label: "Peer-reviewed papers", value: "1.2K+" },
    { label: "Live datasets curated weekly", value: "320" },
    { label: "Collaborating institutions", value: "95" },
  ];

  return (
    <div className={styles.container}>
      {/* Hero Section */}
      <section className={styles.hero}>
        {/* Subtle Scientific Accent Visuals */}
        <div className={styles.scientificAccents}>
          <div className={styles.dnaStrand}></div>
          <div className={styles.proteinStructure}></div>
          <div className={styles.bioNetwork}></div>
        </div>
        <div className={styles.heroContent}>
          <div className={styles.heroBadge}>
            <span className={styles.heroBadgeDot} />
            The Future of Biological Research—Powered by Data
          </div>
          <h1 className={styles.heroTitle}>
            Biology Research Database
          </h1>
          <p className={styles.heroSubtitle}>
            Explore cutting-edge biological research, data visualizations, and scientific discoveries 
            from leading researchers worldwide. Discover insights that drive innovation.
          </p>
          
          <div className={styles.searchContainer}>
            <SearchBar
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder="Search research papers, authors, or keywords..."
              className={styles.heroSearch}
            />
          </div>

          <div className={styles.heroActions}>
            <Link to="/research" className={`${styles.heroButton} ${styles.heroButtonPrimary}`}>
              Explore Research
            </Link>
            <a href="#about" className={`${styles.heroButton} ${styles.heroButtonSecondary}`}>
              Platform tour
            </a>
          </div>

          <div className={styles.heroHighlights}>
            {heroHighlights.map((item) => (
              <div key={item.label} className={styles.highlightCard}>
                <div className={styles.highlightValue}>{item.value}</div>
                <div className={styles.highlightLabel}>{item.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>



      {/* About Section */}
      <section id="about" className={styles.aboutSection}>
        <div className={styles.aboutContent}>
          <div className={styles.aboutText}>
            <h2 className={styles.aboutTitle}>About Biology in Data</h2>
            <p className={styles.aboutDescription}>
              Biology in Data is a comprehensive platform designed to centralize and showcase 
              cutting-edge biological research from around the world. Our mission is to make 
              scientific discoveries more accessible and foster collaboration among researchers, 
              students, and enthusiasts.
            </p>
            <p className={styles.aboutDescription}>
              With advanced visualization tools, intuitive search capabilities, and a growing 
              collection of peer-reviewed research papers, we're building a hub where data 
              meets discovery. Join us in exploring the fascinating world of biological sciences.
            </p>
          </div>
        </div>
      </section>

      {/* Featured Research Section */}
      <section className={styles.researchSection}>
        <div className={styles.researchHeader}>
          <h2 className={styles.researchTitle}>Featured Research</h2>
          <Link to="/research" className={styles.viewAllLink}>
            View All Research
            <ArrowRight size={20} />
          </Link>
        </div>
        
        <div className={styles.researchGrid}>
          {highlightedResearch.map((research) => (
            <ResearchCard key={research._id} {...research} id={research._id} />
          ))}
        </div>
      </section>

      {/* Stats Section (cards only, chart removed) */}
      <section className={styles.statsSection}>
        <div className={styles.statsContainer}>
          <div className={styles.statsContent}>
            <div className={styles.statsGrid}>
              <div className={styles.statCard}>
                <Database size={48} color="#0E8A49" style={{ margin: "0 auto 1rem" }} />
                <div className={styles.statNumber}>1,245</div>
                <div className={styles.statLabel}>Research Papers</div>
              </div>
              <div className={styles.statCard}>
                <Users size={48} color="#146B34" style={{ margin: "0 auto 1rem" }} />
                <div className={styles.statNumber}>{
                    // Count unique authors
                    new Set(researchList.flatMap(r => r.authors)).size
                }+</div>
                <div className={styles.statLabel}>Contributors</div>
              </div>
              <div className={styles.statCard}>
                <Microscope size={48} color="#0E8A49" style={{ margin: "0 auto 1rem" }} />
                <div className={styles.statNumber}>{categories.length}</div>
                <div className={styles.statLabel}>Research Categories</div>
              </div>
              <div className={styles.statCard}>
                <TrendingUp size={48} color="#146B34" style={{ margin: "0 auto 1rem" }} />
                <div className={styles.statNumber}>98%</div>
                <div className={styles.statLabel}>Citation Rate</div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
