#!/usr/bin/env bash
set -euo pipefail

LOG_DIR="/var/log/cpu-profiler"
FLAMEGRAPH_DIR="/opt/FlameGraph"
FREQ=99
RETAIN_HOURS=72
INTERVAL=3600  # 1 hour per slice

mkdir -p "$LOG_DIR"

_cleanup_old() {
    find "$LOG_DIR" -name "*.data" -mmin "+$((RETAIN_HOURS * 60))" -delete
    find "$LOG_DIR" -name "*.svg"  -mmin "+$((RETAIN_HOURS * 60))" -delete
}

_current_slice() {
    date +"%Y%m%d_%H"
}

daemon_run() {
    local pid_filter="${1:-}"
    while true; do
        _cleanup_old
        local slice
        slice="$LOG_DIR/$(_current_slice)"
        local perf_args=(-F "$FREQ" -a -g --call-graph dwarf -o "${slice}.data" -- sleep "$INTERVAL")
        if [[ -n "$pid_filter" ]]; then
            perf_args=(-F "$FREQ" -p "$pid_filter" -g --call-graph dwarf -o "${slice}.data" -- sleep "$INTERVAL")
        fi
        perf record "${perf_args[@]}" 2>/dev/null || true
    done
}

cmd_dump() {
    local start="$1" end="$2"
    local start_ts end_ts
    start_ts=$(date -d "$start" +%s)
    end_ts=$(date -d "$end" +%s)

    local merged="$LOG_DIR/dump_${start_ts}_${end_ts}.data"
    local matched=()

    for f in "$LOG_DIR"/*.data; do
        [[ -f "$f" ]] || continue
        local fname
        fname=$(basename "$f" .data)
        local file_ts
        file_ts=$(date -d "${fname:0:8} ${fname:9:2}:00:00" +%s 2>/dev/null) || continue
        if (( file_ts >= start_ts && file_ts <= end_ts )); then
            matched+=("$f")
        fi
    done

    if [[ ${#matched[@]} -eq 0 ]]; then
        echo "No data found for the given time range." >&2
        exit 1
    fi

    perf script -i "${matched[0]}" > "$merged.script"
    for f in "${matched[@]:1}"; do
        perf script -i "$f" >> "$merged.script"
    done

    "$FLAMEGRAPH_DIR/stackcollapse-perf.pl" "$merged.script" \
        | "$FLAMEGRAPH_DIR/flamegraph.pl" > "$LOG_DIR/flamegraph_${start_ts}_${end_ts}.svg"

    echo "Flame graph: $LOG_DIR/flamegraph_${start_ts}_${end_ts}.svg"
    rm -f "$merged.script"
}

case "${1:-daemon}" in
    daemon) daemon_run "${2:-}" ;;
    dump)   cmd_dump "$2" "$3" ;;
    *)      echo "Usage: $0 [daemon [pid]] | dump <start> <end>" >&2; exit 1 ;;
esac
