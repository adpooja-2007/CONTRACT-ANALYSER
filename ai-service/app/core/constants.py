# Core Constants for AI Service

# Mock Data Templates for Fallback Mock LLM mode
MOCK_TEMPLATES = {
    "nda": {
        "summary": {
            "shortSummary": "Mutual Non-Disclosure Agreement governing the exchange of proprietary information between the parties. It features a strict 5-year confidentiality obligation with standard exclusion clauses.",
            "detailedSummary": "This Mutual Non-Disclosure Agreement (NDA) is executed to facilitate discussions regarding a potential business relationship. It covers technical, financial, and business information. Confidentially marked materials must be kept secret for 5 years after disclosure. Exceptions apply to information that is public, already known, or independently developed.",
            "keyHighlights": [
                "Defines confidential information broadly to cover technical, business, and financial data.",
                "Confidentiality obligation extends for five (5) years from the date of disclosure.",
                "Standard exclusions apply (public domain, prior knowledge, legal compulsion).",
                "Requires return or destruction of confidential materials upon written request."
            ],
            "entities": {
                "parties": ["Acme Corp", "Beta Solutions LLC"],
                "effective_date": "October 12, 2025",
                "notice_period": "30 days written notice",
                "jurisdiction": "State of Delaware",
                "value": "Non-monetary (Information Exchange)"
            }
        },
        "riskReport": {
            "riskScore": 45,
            "risks": [
                {
                    "clause": "Remedies & Injunctions",
                    "severity": "Medium",
                    "riskExplanation": "The agreement specifies that any breach automatically causes irreparable harm, entitling the disclosing party to immediate injunctive relief without proving actual damages.",
                    "saferAlternative": "Amend to state that the disclosing party 'may seek' injunctive relief, subject to showing proof of harm, rather than granting it automatically."
                },
                {
                    "clause": "Term of Confidentiality",
                    "severity": "Medium",
                    "riskExplanation": "A 5-year protection period is standard, but if trade secrets are disclosed, they may lose protection after 5 years if they aren't explicitly excluded from the term limit.",
                    "saferAlternative": "Add a clause stating that trade secrets must remain confidential indefinitely for as long as they qualify as trade secrets under applicable law."
                }
            ]
        },
        "clauses": [
            {
                "clause": "Confidentiality",
                "content": "Receiving Party shall maintain the confidentiality of Disclosing Party's Confidential Information with at least the same degree of care it uses for its own confidential information, but in no event less than a reasonable degree of care."
            },
            {
                "clause": "Termination",
                "content": "This Agreement and the discussions hereunder may be terminated by either Party upon thirty (30) days prior written notice. The obligations of confidentiality shall survive termination for five (5) years."
            },
            {
                "clause": "Intellectual Property",
                "content": "All Confidential Information remains the sole property of the Disclosing Party. No license or property rights, express or implied, are granted under this Agreement."
            }
        ]
    },
    "employment": {
        "summary": {
            "shortSummary": "Full-time Employment Agreement specifying employment terms, salary details, duties, and restrictive covenants (non-compete/non-solicit).",
            "detailedSummary": "This Employment Agreement establishes the terms of employment for a full-time position. It outlines an annual salary, probationary period, performance review schedule, and standard benefits. The agreement contains strict IP assignment clauses, a 1-year post-termination non-compete clause, and a 30-day notice period for resignation or termination without cause.",
            "keyHighlights": [
                "Specifies a 30-day notice period for termination without cause by either party.",
                "Includes a comprehensive assignment of intellectual property created during employment.",
                "Features a 12-month post-employment non-compete clause restricting work with direct competitors.",
                "Outlines standard benefits, vacation policy, and annual performance reviews."
            ],
            "entities": {
                "parties": ["ApexTech Solutions Ltd", "John Doe (Employee)"],
                "effective_date": "January 1, 2026",
                "notice_period": "30 days mutual written notice",
                "jurisdiction": "State of California",
                "value": "$120,000 / annum base salary"
            }
        },
        "riskReport": {
            "riskScore": 75,
            "risks": [
                {
                    "clause": "Non-Compete Restriction",
                    "severity": "High",
                    "riskExplanation": "The 12-month post-employment non-compete restriction covers a broad geographical scope (entire country) and is highly restrictive to career mobility.",
                    "saferAlternative": "Reduce the duration of the non-compete to 3 or 6 months, and limit the geographical scope to a specific city or region."
                },
                {
                    "clause": "Intellectual Property Assignment",
                    "severity": "Medium",
                    "riskExplanation": "The IP assignment clause assigns ownership of all inventions created by the employee during the term of employment, even if developed entirely on their own time and without company equipment.",
                    "saferAlternative": "Exclude inventions created on the employee's personal time, using personal resources, that do not relate directly to the employer's business or R&D."
                },
                {
                    "clause": "Termination Notice Period",
                    "severity": "Medium",
                    "riskExplanation": "The agreement allows the employer to terminate the contract immediately by paying salary in lieu of notice, while the employee is forced to wait out a 30-day notice period.",
                    "saferAlternative": "Make the notice period strictly mutual, requiring 30 days notice or equivalent payment from either party."
                }
            ]
        },
        "clauses": [
            {
                "clause": "Non-Compete",
                "content": "For a period of twelve (12) months following the termination of employment, Employee shall not, directly or indirectly, engage in or perform services for any business entity that competes directly with the Employer."
            },
            {
                "clause": "Termination",
                "content": "Employer may terminate this agreement at any time with or without cause by providing thirty (30) days written notice or payment of base salary in lieu thereof. Employee may terminate this agreement by providing thirty (30) days written notice."
            },
            {
                "clause": "Intellectual Property",
                "content": "Employee agrees that all ideas, inventions, software, and works of authorship created or developed during the course of employment shall be deemed 'work made for hire' and are the sole property of the Employer."
            },
            {
                "clause": "Payment Terms",
                "content": "Employee's base salary shall be paid in semi-monthly installments in accordance with the Company's standard payroll practices, subject to applicable tax withholdings."
            }
        ]
    },
    "generic": {
        "summary": {
            "shortSummary": "Commercial Services Agreement outlining the scope of work, fees, and standard liability rules between two business entities.",
            "detailedSummary": "This Services Agreement sets forth the terms under which a Provider will deliver technical consulting services to a Client. It includes terms on invoicing, deliverables acceptance, intellectual property ownership, and liability limitations. The agreement contains an automatic renewal clause and unlimited liability for breaches of confidentiality.",
            "keyHighlights": [
                "Details a standard 30-day payment term upon invoice receipt.",
                "IP created during the project is assigned to the Client upon full payment of fees.",
                "Includes an automatic 1-year renewal clause unless terminated 60 days prior.",
                "Limits standard damages to the amount paid in the preceding 12 months, with exceptions."
            ],
            "entities": {
                "parties": ["Global Analytics Inc. (Client)", "CloudScale Systems (Provider)"],
                "effective_date": "March 15, 2025",
                "notice_period": "60 days prior written notice for non-renewal",
                "jurisdiction": "State of New York",
                "value": "Milestone-based billing (Estimated $75,000 total)"
            }
        },
        "riskReport": {
            "riskScore": 65,
            "risks": [
                {
                    "clause": "Unlimited Liability Exception",
                    "severity": "High",
                    "riskExplanation": "While standard liability is capped, breaches of confidentiality or IP infringement are carved out, exposing the Provider to unlimited liability.",
                    "saferAlternative": "Insert a super-cap (e.g., 2x or 3x the contract value) for carve-outs instead of exposing the party to unlimited liability."
                },
                {
                    "clause": "Automatic Renewal",
                    "severity": "Medium",
                    "riskExplanation": "The agreement automatically renews for successive 1-year terms unless either party provides 60 days written notice of non-renewal.",
                    "saferAlternative": "Change the renewal clause to require mutual written agreement for renewal rather than automatic rollover."
                },
                {
                    "clause": "Payment Terms",
                    "severity": "Medium",
                    "riskExplanation": "Late payments are subject to a high interest rate of 1.5% per month (18% per annum).",
                    "saferAlternative": "Cap the interest rate on late payments to 0.5% per month or the maximum rate allowed by law, whichever is lower."
                }
            ]
        },
        "clauses": [
            {
                "clause": "Liability",
                "content": "Except for breaches of confidentiality or intellectual property infringement, neither party's total liability under this agreement shall exceed the total amount paid to Provider in the twelve (12) months preceding the claim."
            },
            {
                "clause": "Termination",
                "content": "Either party may terminate this Agreement for convenience upon sixty (60) days prior written notice, or immediately upon written notice if the other party commits a material breach and fails to cure it within fifteen (15) days."
            },
            {
                "clause": "Payment Terms",
                "content": "Invoices shall be issued monthly. Client shall pay all undisputed invoice amounts within thirty (30) days of receipt. Overdue balances shall accrue interest at 1.5% per month."
            }
        ]
    }
}
