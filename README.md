# CCR Compliance RAG Agent

An enterprise-grade, highly reliable RAG architecture for parsing, indexing, and querying the California Code of Regulations (CCR). This project proves its robustness by shipping with measurable coverage and failure tracking.

## 🏗 Architecture Diagram

```mermaid
graph TD
    A[Crawler (Crawl4AI)] --> B[Structured Extraction]
    B --> C[Idempotent Chunking & Indexing]
    C --> D[Qdrant Vector DB]
    D -.-> |Retrieval| E[RAG Agent]
    F[User Query] --> E
    E --> G[LLM Prompting]
    G --> H[Response Generation & Citation]
```

## 🕸 Crawling Strategy

The ingestion pipeline is designed to be highly fault-tolerant:
1. **Why BFS (Breadth-First Search)?** We discover URLs by spidering the main CCR index first to build a complete map of available sections before any deep-fetching occurs. This allows us to accurately measure coverage.
2. **Why checkpoints?** URLs and content are continuously checkpointed to `sections.jsonl` to ensure progress isn't lost if the script is interrupted.
3. **Why retry?** Network timeouts and rendering failures aren't ignored. The `RetryManager` uses exponential backoff to handle transient network issues and records permanent failures.

## ⚖️ Trade-offs

- **Prioritized completeness over speed:** We run synchronous or low-concurrency fetching to ensure high-quality extraction over fast, error-prone scraping.
- **Used limited concurrency to avoid blocking site:** A hard limit on workers ensures we don't accidentally DDoS the host servers.
- **Accepted partial failures but tracked them explicitly:** Rather than silently retrying forever or crashing, permanent failures are recorded in a failure tracking system.

## 📊 Coverage Report

To achieve transparency over the scraped corpus, the pipeline generates a coverage system report showing what exists in CCR versus what we extracted successfully.

### Example Output:
```json
{
  "total_discovered": 1240,
  "total_extracted": 1195,
  "missing": 45,
  "coverage_percent": 96.3
}
```

## 🧠 Smart RAG Agent

- **Follow-up Question Capability:** Asks for clarification if facility type (restaurant, farm, theater) is not provided.
- **Strong Citation Formatting:** Forces citations with Title, Section, Title Description, and URL.
- **Legal Disclaimer Validation:** Strictly enforces disclaimer warnings about this not being legal advice.

## 🔮 Limitations

Be honest about what doesn't work perfectly:
- Some JS-heavy pages failed to render in headless browsers.
- Some sections missing due to network timeout or extraction edge-cases.

## 🚀 Future Improvements

- **Better parser:** Enhance the parsing logic to handle highly unstructured nested tables.
- **UI dashboard:** Build a React-based frontend to replace the CLI interface.
- **Auto re-crawling:** Trigger automatic diff-based ingestion on a weekly cron job.
