#!/bin/bash
# Jarvis AI Hub - Intelligent Router Engine
# Routes queries to optimal AI backend based on task classification and weighting

set -euo pipefail

# Configuration
KB_PATH="/root/.jarvis_ai_hub/knowledge_base.md"
LOG_FILE="/root/.jarvis_ai_hub/router_decisions.log"
ROUTING_CONFIG="/root/.jarvis_ai_hub/routing_config.json"

# AI Backend Status
BACKENDS=(
    "gemini:free:fast:simple-queries"
    "ollama:free:slow:offline-work"
    "claude-haiku:cheap:fast:medium-tasks"
    "claude-code:premium:fast:complex-infrastructure"
)

# Task Classifications
declare -A TASK_WEIGHTS=(
    ["simple-lookup"]="gemini|ollama|claude-haiku"
    ["command-syntax"]="gemini|ollama|claude-haiku"
    ["troubleshooting"]="claude-code|claude-haiku|ollama"
    ["code-generation"]="claude-code|claude-haiku|gemini"
    ["infrastructure-planning"]="claude-code|claude-haiku|gemini"
    ["configuration"]="claude-code|claude-haiku|ollama"
    ["gpu-work"]="claude-code|claude-haiku|gemini"
    ["automation"]="claude-code|claude-haiku|gemini"
    ["decision-making"]="claude-code|claude-haiku|gemini"
    ["cluster-analysis"]="claude-code|gemini|ollama"
)

# Color codes
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
NC='\033[0m'

# Logging function
log_decision() {
    local timestamp=$(date '+%Y-%m-%d %H:%M:%S')
    local classification="$1"
    local selected_ai="$2"
    local query_hash=$(echo "$3" | md5sum | cut -d' ' -f1)
    local context="$4"

    {
        echo "[$timestamp] DECISION"
        echo "  Classification: $classification"
        echo "  Selected AI: $selected_ai"
        echo "  Query Hash: $query_hash"
        echo "  Context: $context"
        echo "---"
    } >> "$LOG_FILE"
}

# Classify incoming query/task
classify_query() {
    local query="$1"
    local classification=""

    # Pattern matching for classification
    if echo "$query" | grep -qi "how do i\|how to\|what is\|what does\|explain"; then
        classification="simple-lookup"
    elif echo "$query" | grep -qi "error\|fail\|wrong\|issue\|problem\|broken"; then
        classification="troubleshooting"
    elif echo "$query" | grep -qi "script\|code\|write\|generate\|function"; then
        classification="code-generation"
    elif echo "$query" | grep -qi "command\|syntax\|flag\|option\|parameter"; then
        classification="command-syntax"
    elif echo "$query" | grep -qi "gpu\|cuda\|nvidia\|transcode\|encode"; then
        classification="gpu-work"
    elif echo "$query" | grep -qi "ansible\|terraform\|automate\|deploy\|provision"; then
        classification="automation"
    elif echo "$query" | grep -qi "design\|architect\|plan\|strategy\|should we"; then
        classification="decision-making"
    elif echo "$query" | grep -qi "configure\|setup\|install\|enable\|disable"; then
        classification="configuration"
    elif echo "$query" | grep -qi "analyze\|performance\|optimize\|bottleneck\|capacity"; then
        classification="cluster-analysis"
    elif echo "$query" | grep -qi "infrastructure\|cluster\|proxmox\|vm\|container"; then
        classification="infrastructure-planning"
    else
        classification="simple-lookup"  # Default fallback
    fi

    echo "$classification"
}

# Check AI backend availability
check_backend_status() {
    local backend="$1"

    case "$backend" in
        "gemini")
            if [ -n "${GOOGLE_AI_API_KEY:-}" ] && [ "$GOOGLE_AI_API_KEY" != "REPLACE_ME" ]; then
                return 0
            fi
            return 1
            ;;
        "claude-haiku")
            if [ -n "${ANTHROPIC_API_KEY:-}" ] && [ "$ANTHROPIC_API_KEY" != "sk-ant-REPLACE_ME" ]; then
                return 0
            fi
            return 1
            ;;
        "claude-code")
            # Always available (current session)
            return 0
            ;;
        "ollama")
            # Ollama runs in CT 101 (Ollama container)
            # Check if service is running and has models
            if pct exec 101 -- curl -s http://localhost:11434/api/tags 2>/dev/null | grep -q "codellama\|llama2\|mistral\|phi"; then
                return 0
            fi
            return 1
            ;;
        *)
            return 1
            ;;
    esac
}

# Select best AI based on classification and availability
select_ai() {
    local classification="$1"
    local preferred_chain="${TASK_WEIGHTS[$classification]:-simple-lookup}"

    # Split preferred chain and try in order
    IFS='|' read -ra PREFS <<< "$preferred_chain"

    for ai in "${PREFS[@]}"; do
        if check_backend_status "$ai"; then
            echo "$ai"
            return 0
        fi
    done

    # If no preferred AI available, return first available
    for ai in "${PREFS[@]}"; do
        echo "$ai"
        return 0
    done

    return 1
}

# Get routing recommendation
route_query() {
    local query="$1"
    local show_reasoning="${2:-false}"

    # Classify the query
    local classification=$(classify_query "$query")

    # Select best AI
    local selected_ai=$(select_ai "$classification")

    # Log the decision
    log_decision "$classification" "$selected_ai" "$query" "automatic routing"

    # Output result
    if [ "$show_reasoning" = "true" ]; then
        echo -e "${CYAN}═══════════════════════════════════════${NC}"
        echo -e "${BLUE}Query Classification: ${CYAN}$classification${NC}"
        echo -e "${BLUE}Selected AI: ${GREEN}$selected_ai${NC}"
        echo -e "${BLUE}Preferred Chain: ${CYAN}${TASK_WEIGHTS[$classification]:-unknown}${NC}"
        echo ""
        echo -e "${YELLOW}Why $selected_ai?${NC}"
        print_routing_rationale "$classification" "$selected_ai"
        echo -e "${CYAN}═══════════════════════════════════════${NC}"
        echo ""
    fi

    echo "$selected_ai"
}

# Explain routing decision
print_routing_rationale() {
    local classification="$1"
    local selected_ai="$2"

    case "$classification" in
        "simple-lookup")
            echo "  Simple factual question - fastest free/cheap response"
            ;;
        "troubleshooting")
            echo "  Complex problem solving - needs Claude's reasoning ability"
            ;;
        "code-generation")
            echo "  Requires code output - Claude Code best for infrastructure code"
            ;;
        "command-syntax")
            echo "  Quick syntax reference - Gemini/Ollama good, fast response"
            ;;
        "gpu-work")
            echo "  GPU-specific work - needs detailed technical guidance"
            ;;
        "automation")
            echo "  Complex automation task - needs structured code generation"
            ;;
        "decision-making")
            echo "  Architectural decision - needs deep reasoning ability"
            ;;
        "configuration")
            echo "  System configuration - detailed step-by-step guidance"
            ;;
        "cluster-analysis")
            echo "  Analysis of cluster state - needs logical reasoning"
            ;;
        "infrastructure-planning")
            echo "  Long-term planning - needs strategic thinking"
            ;;
    esac

    case "$selected_ai" in
        "gemini")
            echo "  → Fast, free tier available, good for quick answers"
            ;;
        "ollama")
            echo "  → Free local inference, works offline"
            ;;
        "claude-haiku")
            echo "  → Cheap API, good reasoning, fast response"
            ;;
        "claude-code")
            echo "  → Premium reasoning, best for complex infrastructure work"
            ;;
    esac
}

# Show router status and available backends
show_status() {
    echo -e "${BLUE}═══════════════════════════════════════${NC}"
    echo -e "${CYAN}Jarvis AI Hub Router - Backend Status${NC}"
    echo -e "${BLUE}═══════════════════════════════════════${NC}"
    echo ""

    for backend in "${BACKENDS[@]}"; do
        local ai_name=$(echo "$backend" | cut -d: -f1)
        local ai_type=$(echo "$backend" | cut -d: -f2)
        local speed=$(echo "$backend" | cut -d: -f3)

        if check_backend_status "$ai_name"; then
            echo -e "${GREEN}✓ $ai_name${NC} ($ai_type, $speed)"
        else
            echo -e "${RED}✗ $ai_name${NC} (not configured)"
        fi
    done

    echo ""
    echo -e "${BLUE}═══════════════════════════════════════${NC}"
    echo -e "${CYAN}Task Classification Examples:${NC}"
    echo ""
    for task_type in "${!TASK_WEIGHTS[@]}"; do
        echo -e "  ${YELLOW}$task_type${NC}"
        echo -e "    → ${TASK_WEIGHTS[$task_type]}"
    done
    echo ""
}

# Show recent routing decisions
show_history() {
    local lines="${1:-20}"

    echo -e "${BLUE}Recent Router Decisions (last $lines):${NC}"
    echo ""

    if [ -f "$LOG_FILE" ]; then
        grep "^\\[" "$LOG_FILE" | tail -$lines
    else
        echo "No routing history yet."
    fi
}

# Main CLI
main() {
    local cmd="${1:-}"

    case "$cmd" in
        route)
            shift
            route_query "$@"
            ;;
        route-verbose)
            shift
            route_query "$*" "true"
            ;;
        status)
            show_status
            ;;
        history)
            shift
            show_history "$@"
            ;;
        classify)
            shift
            echo "$(classify_query "$*")"
            ;;
        help|--help|-h|"")
            cat << 'EOF'
╔═══════════════════════════════════════════════════════════════╗
║       Jarvis AI Hub - Router Engine                           ║
║  Intelligent routing to optimal AI backend                    ║
╚═══════════════════════════════════════════════════════════════╝

USAGE:
  router.sh [COMMAND] [ARGUMENTS]

COMMANDS:
  route <QUERY>            Route query to best AI (silent)
  route-verbose <QUERY>    Route query with explanation
  classify <QUERY>         Just classify without routing
  status                   Show available backends
  history [N]              Show last N routing decisions
  help                     Show this help

EXAMPLES:
  router.sh route "How do I restart a container?"
  router.sh route-verbose "Write a script to backup all VMs"
  router.sh classify "GPU not working"
  router.sh status
  router.sh history 50

The router automatically classifies queries and selects the best AI:
  - Gemini Flash: Free tier, fast, good for simple questions
  - Ollama: Free local, offline capable, slower
  - Claude Haiku: Cheap API, good reasoning, fast
  - Claude Code: Premium, best for complex infrastructure work
EOF
            ;;
        *)
            echo -e "${RED}Unknown command: $cmd${NC}"
            echo "Run with 'help' for usage"
            ;;
    esac
}

main "$@"
