# DNS

The Domain Name System (DNS) is a distributed, hierarchical database. How does a client find the IP address for `example.com`?

## Architecture

| Component | Responsibility | Typically operated by |
|---|---|---|
| Client | Requests a DNS record, usually through an OS stub resolver. | User device |
| Recursive resolver | Coordinates lookups and caches answers and referrals. | ISP, organization or public DNS provider |
| Root server | Refers the resolver to the relevant TLD servers. | Root server operators |
| TLD (Top-Level Domain) server | Delegates domains under a suffix such as `.com`. | Domain registry |
| Authoritative server | Serves official records for a DNS zone. | DNS hosting provider or domain owner |

## Key concepts

- **TTL (Time to Live)** sets how long a resolver can normally reuse a record, in seconds.
- A **referral** tells the resolver which name servers to ask next.
- **Caching** lets a resolver reuse answers and referrals until they expire.
- Your **ISP (Internet Service Provider)** often runs your default recursive resolver. You can also use public recursive resolvers such as Cloudflare (`1.1.1.1`), Google (`8.8.8.8`) or Quad9 (`9.9.9.9`).

## Common DNS records

The query type tells the resolver which resource records to look up.

| Type | Purpose | Example value |
|---|---|---|
| A | IPv4 address | `192.0.2.10` |
| AAAA | IPv6 address | `2001:db8::10` |
| CNAME | Alias to another name | `example.com.` |
| NS | Authoritative name server | `ns1.example.com.` |
| MX | Mail server and priority | `10 mail.example.com.` |
| TXT | Text data, e.g. verification | `"verification=example"` |
| SOA | Zone metadata, including a serial number | `2026122701` (serial only) |

## Resolution

```mermaid
sequenceDiagram
    participant C as Client
    participant R as Resolver
    participant O as Root
    participant T as .com TLD
    participant A as Authoritative
    C->>R: A example.com
    alt Final answer cached
        R-->>C: IP + remaining TTL
    else Cold lookup
        R->>O: A example.com
        O-->>R: .com NS referral
        R->>T: A example.com
        T-->>R: example.com NS referral
        R->>A: A example.com
        A-->>R: IP + TTL
        R-->>C: IP + TTL
    end
```

On a cache hit, the resolver replies immediately with the remaining TTL. On a cold lookup, the resolver follows referrals from the root to `.com` and then to the authoritative server for `example.com`. A cached referral lets it skip earlier steps.

The client then connects to the application server. This example omits aliases, DNSSEC, query name minimization and lookups for name server addresses.

## Practical considerations

<details><summary>Why lower the TTL before migrating a server?</summary><p>You cannot globally invalidate DNS caches. If the TTL is one hour, lower it to five minutes at least an hour before changing the IP. That gives cached answers time to expire. Keep the old destination available during the transition where possible, and restore the TTL once stable.</p></details>

<details><summary>Can a low TTL make a website slower?</summary><p>It can reduce cache hit rates, increasing DNS query traffic and potentially adding lookup latency. It does not directly slow HTTP requests or application processing.</p></details>

<details><summary>What happens if authoritative DNS servers become unavailable?</summary><p>Resolvers can continue serving valid cached answers. Uncached or expired records may fail to resolve if no authoritative server is reachable. Some resolvers can serve stale answers temporarily. Redundant authoritative servers reduce this risk.</p></details>

<details><summary>Can DNS distribute traffic across application servers?</summary><p>Yes. Multiple A or AAAA records or policy-based DNS responses can distribute traffic, but caching and client address selection limit control. DNS alone does not guarantee even balancing or immediate failover.</p></details>
