---
name: cpu-profiler
description: 生成 Linux 持续 CPU Profiling 项目的完整文件集（perf + FlameGraph + systemd）
---

# Skill: cpu-profiler

当用户要求创建或初始化一个 Linux CPU 持续采样项目时，按以下步骤执行：

## 步骤 1 — 主采集脚本

创建 `usr/local/bin/cpu-profiler-daemon.sh`：
- 常驻循环，每小时一个 perf 数据切片
- 采样频率 99Hz，`--call-graph dwarf`
- 支持 `daemon [pid]` 和 `dump <start> <end>` 两个子命令
- `dump` 命令：匹配时间范围内的切片 → stackcollapse → flamegraph → SVG
- 自动清理 72 小时前的数据

## 步骤 2 — Systemd 服务

创建 `etc/systemd/system/cpu-profiler.service`：
- `Type=simple`，`Restart=on-failure`
- `ExecStart` 指向主脚本

## 步骤 3 — Logrotate

创建 `etc/logrotate.d/cpu-profiler`：
- 覆盖 `*.data` 和 `*.svg`
- `hourly`，`rotate 72`，`nocompress`

## 步骤 4 — README

生成 `README.md`，包含：依赖安装、部署命令、启停命令、dump 用法、采样规格表。

## 部署命令（供 README 引用）

```bash
sudo cp usr/local/bin/cpu-profiler-daemon.sh /usr/local/bin/
sudo chmod +x /usr/local/bin/cpu-profiler-daemon.sh
sudo cp etc/systemd/system/cpu-profiler.service /etc/systemd/system/
sudo cp etc/logrotate.d/cpu-profiler /etc/logrotate.d/
sudo git clone https://github.com/brendangregg/FlameGraph /opt/FlameGraph
sudo systemctl daemon-reload && sudo systemctl enable --now cpu-profiler
```
