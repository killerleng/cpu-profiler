# 项目：Linux持续CPU Profiling工具

## 技术栈

- perf（内核采样）
- Bash（采集脚本）
- FlameGraph（火焰图生成）
- Systemd（后台守护）
- logrotate（日志轮转）

## 目录结构

/ 
├── usr/local/bin/
│ └── cpu-profiler-daemon.sh # 主采集脚本
├── var/log/cpu-profiler/ #采样数据存储
├── etc/systemd/system/

│ └── cpu-profiler.service #自启动服务
└── opt/FlameGraph/ # 类型定义

## 采集规范

- 常驻环形缓冲区模式，避免磁盘暴涨
- 按小时切片存储，自动清理过期数据
- 采样频率 99Hz，降低业务性能损耗
- 支持全系统 / 指定进程采样

## 数据管理

- 历史采样：按时间戳命名，保留 72 小时
- 回溯查询：输入时间段自动匹配数据
- 输出格式：perf 原始数据 + SVG 火焰图

## 常用命令

- `systemctl start cpu-profiler` - 启动采集
- `systemctl stop cpu-profiler` - 停止采集
- `cpu-profiler-daemon.sh dump 起始时间 结束时间` - 生成火焰图