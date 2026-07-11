import requests

NVD_API_URL = "https://services.nvd.nist.gov/rest/json/cves/2.0"


def fetch_recent_cves(results_per_page: int = 15):
    """
    Fetches recently published CVEs (real vulnerabilities) from the
    National Vulnerability Database — a free public API, no key required
    for low-volume use.
    """
    try:
        params = {
            "resultsPerPage": results_per_page,
            "startIndex": 0,
        }
        response = requests.get(NVD_API_URL, params=params, timeout=8)
        data = response.json()

        vulnerabilities = []
        for item in data.get("vulnerabilities", []):
            cve = item.get("cve", {})
            cve_id = cve.get("id", "Unknown")

            descriptions = cve.get("descriptions", [])
            description = next(
                (d["value"] for d in descriptions if d.get("lang") == "en"),
                "No description available.",
            )

            metrics = cve.get("metrics", {})
            severity = "UNKNOWN"
            score = None

            for key in ["cvssMetricV31", "cvssMetricV30", "cvssMetricV2"]:
                if key in metrics and len(metrics[key]) > 0:
                    cvss_data = metrics[key][0].get("cvssData", {})
                    severity = metrics[key][0].get(
                        "baseSeverity", cvss_data.get("baseSeverity", "UNKNOWN")
                    )
                    score = cvss_data.get("baseScore")
                    break

            vulnerabilities.append({
                "cve_id": cve_id,
                "description": description[:300],
                "severity": severity,
                "score": score,
                "published": cve.get("published", ""),
            })

        return vulnerabilities

    except Exception as e:
        return []