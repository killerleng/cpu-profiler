# Linux 持续 CPU Profiling 工具

基于 `perf` + `FlameGraph` 的常驻采样守护进程，支持全系统或指定进程采样，自动生成 SVG 火焰图。

## 依赖

```bash
# Ubuntu/Debian
sudo apt install linux-tools-common linux-tools-$(uname -r) git

# 安装 FlameGraph
sudo git clone https://github.com/brendangregg/FlameGraph /opt/FlameGraph
```

## 安装

```bash
sudo cp usr/local/bin/cpu-profiler-daemon.sh /usr/local/bin/
sudo chmod +x /usr/local/bin/cpu-profiler-daemon.sh
sudo cp etc/systemd/system/cpu-profiler.service /etc/systemd/system/
sudo cp etc/logrotate.d/cpu-profiler /etc/logrotate.d/
sudo systemctl daemon-reload
```

## 使用

### 启动 / 停止

```bash
systemctl start cpu-profiler    # 启动全系统采样
systemctl stop cpu-profiler     # 停止
systemctl enable cpu-profiler   # 开机自启
```

### 指定进程采样

编辑 `/etc/systemd/system/cpu-profiler.service`，将 `ExecStart` 改为：

```
ExecStart=/usr/local/bin/cpu-profiler-daemon.sh daemon <PID>
```

### 生成火焰图

```bash
cpu-profiler-daemon.sh dump "2026-04-28 10:00" "2026-04-28 12:00"
# 输出: /var/log/cpu-profiler/flamegraph_<start>_<end>.svg
```

## 采样规格

| 参数 | 值 |
|------|----|
| 采样频率 | 99 Hz |
| 切片粒度 | 1 小时 |
| 数据保留 | 72 小时 |
| 存储路径 | `/var/log/cpu-profiler/` |

## 目录结构

```
/usr/local/bin/cpu-profiler-daemon.sh   # 主脚本
/var/log/cpu-profiler/                  # 采样数据 & 火焰图
/etc/systemd/system/cpu-profiler.service
/etc/logrotate.d/cpu-profiler
/opt/FlameGraph/                        # FlameGraph 工具
```
