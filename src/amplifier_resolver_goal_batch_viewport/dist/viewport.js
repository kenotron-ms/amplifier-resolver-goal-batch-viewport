import { useMemo as e, useRef as t, useState as n } from "react";
import { jsx as r, jsxs as i } from "react/jsx-runtime";
//#region src/types.ts
function a(e) {
	return !e || typeof e != "object" ? {
		phase: "initializing",
		phase_detail: "",
		task_preview: "",
		manager_turn: 0,
		elapsed_seconds: 0,
		lanes: {},
		decisions: [],
		tool_mix: {},
		narrative: [],
		timeline: []
	} : {
		phase: e.phase ?? "initializing",
		phase_detail: e.phase_detail ?? "",
		task_preview: e.task_preview ?? "",
		manager_turn: e.manager_turn ?? 0,
		elapsed_seconds: e.elapsed_seconds ?? 0,
		init_steps: Array.isArray(e.init_steps) ? e.init_steps : void 0,
		batch: e.batch ?? void 0,
		lanes: e.lanes ?? {},
		decisions: Array.isArray(e.decisions) ? e.decisions : [],
		tool_mix: e.tool_mix ?? {},
		narrative: Array.isArray(e.narrative) ? e.narrative : [],
		timeline: Array.isArray(e.timeline) ? e.timeline : []
	};
}
var o = /* @__PURE__ */ new Set(["goal_batch.manager_tool_call", "goal_batch.manager_tool_result"]);
function s(e, t) {
	return e === "goal_batch.manager_tool_call" ? "dispatch" : t ? "result" : "error";
}
function c(e, t) {
	let n = typeof t.tool == "string" ? t.tool : "tool";
	return e === "goal_batch.manager_tool_call" ? `Calling ${n}` : `${n} ${t.success === !1 ? "failed" : "succeeded"}`;
}
function l(e, t) {
	let n = t.phase, r = t.manager_turn, i = [], a = [], l = [], u = null, d = 0;
	function f(e) {
		if (typeof e != "string") return d;
		let t = new Date(e).getTime();
		return Number.isNaN(t) ? d : (u === null && (u = t), (t - u) / 1e3);
	}
	for (let t of e) {
		let e = t.event_type ?? t.type, u = t.data ?? {}, p = f(t.timestamp);
		if (d = Math.max(d, p), e === "resolver:phase" && typeof u.phase == "string" && (n = u.phase), e === "goal_batch.manager_turn" && typeof u.turn == "number" && (r = u.turn), e && o.has(e)) {
			let n = e === "goal_batch.manager_tool_call" ? u.input_preview : u.result_preview;
			i.push({
				time: t.timestamp ?? "",
				text: c(e, u),
				type: s(e, u.success !== !1),
				detail: typeof n == "string" && n.trim().length > 0 ? n : void 0
			});
		}
		if (e === "goal_batch.manager_tool_call") {
			let e = typeof u.tool == "string" ? u.tool : "tool";
			l.push({
				start: p,
				tool: e
			});
		} else if (e === "goal_batch.manager_tool_result") {
			let e = l.shift();
			if (e !== void 0) {
				let t = u.success !== !1, n = Math.max(0, p - e.start);
				a.push({
					start: e.start,
					end: p,
					type: t ? "completed" : "failed",
					label: `${e.tool} \u2014 ${t ? "succeeded" : "failed"} (${n.toFixed(1)}s)`
				});
			}
		}
	}
	for (let e of l) a.push({
		start: e.start,
		type: "calling",
		label: `${e.tool} \u2014 in progress`
	});
	let p = a.length > 0 ? [{
		id: "manager",
		label: "Manager",
		spans: a
	}] : t.timeline;
	return {
		...t,
		phase: n,
		manager_turn: r,
		narrative: i.length > 0 ? i : t.narrative,
		timeline: p,
		elapsed_seconds: e.length > 0 ? d : t.elapsed_seconds
	};
}
var u = /(^|\s)(\S+\.(?:md|txt|rst|adoc))$/i;
function d(e) {
	let t = u.exec(e);
	if (!t) return { text: e };
	let n = t[2];
	return {
		text: e.slice(0, t.index + t[1].length).trimEnd(),
		docRef: n
	};
}
function f(e) {
	return e < 1e3 ? String(Math.round(e)) : `${(e / 1e3).toFixed(1)}k`;
}
var p = "__manager__", m = {
	void: "#0a0a0a",
	surface1: "#141414",
	surface2: "#1c1c1c",
	surface3: "#242424",
	running: "#5b6cf0",
	done: "#10b981",
	blocked: "#f59e0b",
	failed: "#ef4444",
	cyan: "#5b6cf0",
	cyanHot: "#7b8af5",
	alarm: "#f59e0b",
	error: "#ef4444",
	completed: "#10b981",
	pending: "#4a4a4a",
	textPrimary: "#e6e6e6",
	textSecondary: "#a3a3a3",
	textTertiary: "#6b6b6b",
	textQuaternary: "#4a4a4a",
	textAccent: "#7b8af5",
	textOnPrimary: "#ffffff",
	borderSubtle: "rgba(54, 54, 54, 0.5)",
	borderDim: "rgba(54, 54, 54, 0.8)",
	borderAccent: "#5b6cf0",
	borderAlarm: "rgba(245, 158, 11, 0.3)",
	diffAdd: "#4ade80",
	diffDel: "#f87171"
}, h = {
	mono: "'JetBrains Mono', 'IBM Plex Mono', monospace",
	ui: "'Inter', system-ui, sans-serif",
	code: "'JetBrains Mono', monospace"
}, g = {
	tight: "-0.01em",
	normal: "0",
	wide: "0.04em",
	section: "0.08em",
	wider: "0.12em",
	wordmark: "0.18em"
}, _ = {
	running: m.running,
	done: m.done,
	blocked: m.blocked,
	failed: m.failed
}, v = {
	dispatch: {
		bg: "rgba(139, 92, 246, 0.15)",
		border: "rgba(139, 92, 246, 0.35)",
		fg: "#c084fc"
	},
	tool: {
		bg: "rgba(6, 182, 212, 0.12)",
		border: "rgba(6, 182, 212, 0.3)",
		fg: "#22d3ee"
	},
	result: {
		bg: "rgba(16, 185, 129, 0.15)",
		border: "rgba(16, 185, 129, 0.3)",
		fg: "#4ade80"
	},
	error: {
		bg: "rgba(239, 68, 68, 0.15)",
		border: "rgba(239, 68, 68, 0.3)",
		fg: "#f87171"
	},
	status: {
		bg: "rgba(91, 108, 240, 0.15)",
		border: "rgba(91, 108, 240, 0.3)",
		fg: "#7b8af5"
	}
}, y = "\n@keyframes goal-batch-pulse {\n  0%, 100% { opacity: 1; }\n  50%      { opacity: 0.35; }\n}\n", b = "\n@keyframes goal-batch-slide-in {\n  from { opacity: 0; transform: translateY(6px); }\n  to   { opacity: 1; transform: none; }\n}\n";
function x(e, t) {
	let n = /^#([0-9a-f]{6})$/i.exec(e);
	if (!n) return e;
	let r = parseInt(n[1], 16);
	return `rgba(${r >> 16 & 255}, ${r >> 8 & 255}, ${r & 255}, ${t})`;
}
function S() {
	if (typeof document > "u") return;
	let e = "goal-batch-keyframes";
	if (!document.getElementById(e)) {
		let t = document.createElement("style");
		t.id = e, t.textContent = y + b, document.head.appendChild(t);
	}
}
//#endregion
//#region src/utils/timeFormat.ts
function C(e) {
	if (e <= 0) return "0s";
	let t = Math.floor(e), n = Math.floor(t / 3600), r = Math.floor(t % 3600 / 60), i = t % 60;
	return n > 0 ? `${n}h ${r}m` : r > 0 ? `${r}m ${i}s` : `${i}s`;
}
function w(e) {
	try {
		let t = new Date(e);
		return isNaN(t.getTime()) ? e : t.toLocaleTimeString("en-US", { hour12: !1 });
	} catch {
		return e;
	}
}
//#endregion
//#region src/utils/useKnownRecord.ts
function T(e) {
	let n = t({});
	for (let [t, r] of Object.entries(e)) n.current[t] = r;
	return n.current;
}
//#endregion
//#region src/components/TopBar.tsx
function E({ repoName: e, shortSha: t, isLive: a, statusLabel: o, elapsedSeconds: s, onPauseBatch: c }) {
	S();
	let [l, u] = n(!1);
	return /* @__PURE__ */ i("div", {
		"data-testid": "top-bar",
		style: {
			height: "40px",
			flexShrink: 0,
			display: "flex",
			alignItems: "center",
			gap: "12px",
			padding: "0 12px 0 20px",
			background: "rgba(20, 20, 20, 0.8)",
			borderBottom: `1px solid ${m.borderSubtle}`,
			fontFamily: h.ui
		},
		children: [
			/* @__PURE__ */ r("div", {
				style: {
					fontFamily: h.mono,
					fontWeight: 500,
					letterSpacing: g.wordmark,
					fontSize: "12px",
					color: m.textPrimary
				},
				children: "AMPLIFIER"
			}),
			/* @__PURE__ */ r("div", { style: {
				width: "1px",
				height: "16px",
				background: "#363636"
			} }),
			/* @__PURE__ */ i("div", {
				style: {
					display: "flex",
					alignItems: "center",
					gap: "8px",
					fontSize: "12px",
					color: m.textSecondary
				},
				children: [
					/* @__PURE__ */ r("span", {
						style: {
							color: m.textPrimary,
							fontWeight: 500
						},
						children: "goal-batch"
					}),
					/* @__PURE__ */ r("span", {
						style: { color: m.textQuaternary },
						children: "/"
					}),
					/* @__PURE__ */ r("span", {
						style: { fontFamily: h.mono },
						children: e
					}),
					t && /* @__PURE__ */ r("span", {
						style: {
							fontFamily: h.mono,
							color: m.textTertiary
						},
						children: t
					})
				]
			}),
			/* @__PURE__ */ i("div", {
				style: {
					marginLeft: "auto",
					display: "flex",
					alignItems: "center",
					gap: "6px"
				},
				children: [
					/* @__PURE__ */ i("div", {
						"data-testid": "status-pill",
						style: {
							display: "flex",
							alignItems: "center",
							gap: "6px",
							padding: "3px 8px",
							border: `1px solid ${a ? "rgba(91, 108, 240, 0.3)" : m.borderDim}`,
							background: a ? "rgba(91, 108, 240, 0.15)" : "transparent",
							borderRadius: "4px",
							fontSize: "11px",
							color: a ? m.textAccent : m.textSecondary
						},
						children: [/* @__PURE__ */ r("span", { style: {
							width: "6px",
							height: "6px",
							borderRadius: "50%",
							background: a ? m.running : m.textQuaternary,
							display: "inline-block",
							...a ? { animation: "goal-batch-pulse 1.8s ease-in-out infinite" } : {}
						} }), o]
					}),
					/* @__PURE__ */ r("div", {
						"data-testid": "elapsed-clock",
						style: {
							fontFamily: h.mono,
							fontSize: "12px",
							color: m.textSecondary,
							fontVariantNumeric: "tabular-nums"
						},
						children: C(s)
					}),
					/* @__PURE__ */ r("button", {
						type: "button",
						"data-testid": "pause-batch-button",
						onClick: c,
						onMouseEnter: () => u(!0),
						onMouseLeave: () => u(!1),
						style: {
							display: "flex",
							alignItems: "center",
							gap: "6px",
							padding: "4px 10px",
							background: l ? m.surface3 : "transparent",
							border: `1px solid ${l ? "#363636" : m.borderDim}`,
							borderRadius: "4px",
							color: l ? m.textPrimary : m.textSecondary,
							fontFamily: "inherit",
							fontSize: "12px",
							cursor: "pointer",
							transition: "all 120ms ease-out"
						},
						children: "Pause batch"
					})
				]
			})
		]
	});
}
//#endregion
//#region src/components/GoalBar.tsx
function D({ taskPreview: e, tallies: t }) {
	let { text: n, docRef: a } = d(e);
	return /* @__PURE__ */ i("div", {
		"data-testid": "goal-bar",
		style: {
			flexShrink: 0,
			display: "flex",
			alignItems: "center",
			gap: "20px",
			padding: "12px 20px",
			borderBottom: `1px solid ${m.borderSubtle}`,
			background: m.void
		},
		children: [/* @__PURE__ */ i("div", {
			style: {
				minWidth: 0,
				flex: 1
			},
			children: [/* @__PURE__ */ r("div", {
				style: {
					fontSize: "10px",
					letterSpacing: "0.08em",
					textTransform: "uppercase",
					color: m.textTertiary,
					marginBottom: "3px"
				},
				children: "Goal"
			}), /* @__PURE__ */ i("div", {
				"data-testid": "goal-text",
				style: {
					fontSize: "14px",
					fontWeight: 500,
					color: m.textPrimary,
					overflow: "hidden",
					textOverflow: "ellipsis",
					whiteSpace: "nowrap"
				},
				children: [n, a && /* @__PURE__ */ r("span", {
					"data-testid": "goal-doc-ref",
					style: {
						fontFamily: h.mono,
						fontSize: "12.5px",
						color: m.textSecondary,
						marginLeft: "6px"
					},
					children: a
				})]
			})]
		}), /* @__PURE__ */ r("div", {
			style: {
				display: "flex",
				alignItems: "stretch",
				gap: 0,
				flexShrink: 0
			},
			children: t.map((e) => /* @__PURE__ */ i("div", {
				"data-testid": `tally-${e.label}`,
				style: {
					padding: "0 16px",
					borderLeft: `1px solid ${m.borderSubtle}`
				},
				children: [/* @__PURE__ */ i("div", {
					style: {
						display: "flex",
						alignItems: "baseline",
						gap: "6px"
					},
					children: [/* @__PURE__ */ r("span", {
						style: {
							fontFamily: h.mono,
							fontSize: "20px",
							fontWeight: 500,
							fontVariantNumeric: "tabular-nums",
							color: e.n ? e.color : m.textQuaternary
						},
						children: e.n
					}), /* @__PURE__ */ r("span", {
						style: {
							fontSize: "11px",
							color: m.textTertiary
						},
						children: e.label
					})]
				}), /* @__PURE__ */ r("div", { style: {
					marginTop: "5px",
					height: "2px",
					borderRadius: "1px",
					width: "56px",
					background: e.n ? e.color : m.surface3,
					opacity: e.n ? .7 : 1
				} })]
			}, e.label))
		})]
	});
}
//#endregion
//#region src/components/LaneSidebar.tsx
function O(e, t) {
	let n = e.end ?? t;
	return C(Math.max(0, n - e.start));
}
function k(e) {
	return e.pr ? {
		label: e.pr,
		color: m.diffAdd
	} : e.status === "blocked" ? {
		label: "push blocked",
		color: m.blocked
	} : {
		label: "no PR yet",
		color: m.textQuaternary
	};
}
function A({ laneId: e, lane: t, isSelected: n, nowSeconds: a, onSelect: o }) {
	let s = _[t.status], c = k(t);
	return /* @__PURE__ */ i("div", {
		"data-testid": `lane-card-${e}`,
		onClick: () => o(e),
		style: {
			display: "flex",
			flexDirection: "column",
			gap: "5px",
			padding: "9px 10px",
			marginBottom: "4px",
			borderRadius: "6px",
			cursor: "pointer",
			transition: "all 120ms ease-out",
			border: `1px solid ${n ? "rgba(91, 108, 240, 0.45)" : m.borderSubtle}`,
			background: n ? m.surface3 : "transparent"
		},
		children: [
			/* @__PURE__ */ i("div", {
				style: {
					display: "flex",
					alignItems: "center",
					gap: "8px"
				},
				children: [
					/* @__PURE__ */ r("span", { style: {
						width: "7px",
						height: "7px",
						borderRadius: "50%",
						flexShrink: 0,
						background: s,
						...t.status === "running" ? { animation: "goal-batch-pulse 1.8s ease-in-out infinite" } : {}
					} }),
					/* @__PURE__ */ r("span", {
						style: {
							fontFamily: h.mono,
							fontSize: "12.5px",
							fontWeight: 500,
							color: m.textPrimary,
							overflow: "hidden",
							textOverflow: "ellipsis",
							whiteSpace: "nowrap",
							flex: 1,
							minWidth: 0
						},
						children: t.id
					}),
					/* @__PURE__ */ r("span", {
						style: {
							fontFamily: h.mono,
							fontSize: "11px",
							color: m.textTertiary,
							fontVariantNumeric: "tabular-nums",
							flexShrink: 0
						},
						children: O(t, a)
					})
				]
			}),
			/* @__PURE__ */ r("div", {
				style: {
					display: "flex",
					alignItems: "center",
					gap: "6px",
					paddingLeft: "14px"
				},
				children: /* @__PURE__ */ r("span", {
					style: {
						fontSize: "12px",
						lineHeight: 1.4,
						overflow: "hidden",
						textOverflow: "ellipsis",
						whiteSpace: "nowrap",
						color: t.status === "blocked" ? m.blocked : m.textSecondary
					},
					children: t.step
				})
			}),
			/* @__PURE__ */ i("div", {
				style: {
					display: "flex",
					alignItems: "center",
					gap: "10px",
					paddingLeft: "14px",
					minWidth: 0,
					overflow: "hidden",
					whiteSpace: "nowrap",
					fontFamily: h.mono,
					fontSize: "10.5px",
					color: m.textQuaternary
				},
				children: [
					/* @__PURE__ */ i("span", { children: [t.calls, " calls"] }),
					/* @__PURE__ */ r("span", { children: t.diff }),
					/* @__PURE__ */ r("span", {
						style: { color: c.color },
						children: c.label
					})
				]
			})
		]
	});
}
function j({ lanes: e, laneCount: n, selectedId: a, onSelect: o, nowSeconds: s, managerTodos: c, managerCalls: l }) {
	S();
	let u = t({});
	for (let [t, n] of Object.entries(e)) u.current[t] = n;
	let d = Object.entries(u.current), f = n ?? d.length, g = a === p;
	return /* @__PURE__ */ i("div", {
		style: {
			width: "288px",
			flexShrink: 0,
			display: "flex",
			flexDirection: "column",
			minHeight: 0,
			borderRight: `1px solid ${m.borderSubtle}`,
			background: m.void
		},
		children: [
			/* @__PURE__ */ i("div", {
				style: {
					display: "flex",
					alignItems: "center",
					justifyContent: "space-between",
					padding: "10px 14px",
					borderBottom: `1px solid ${m.borderSubtle}`
				},
				children: [/* @__PURE__ */ r("span", {
					style: {
						fontSize: "11px",
						letterSpacing: "0.08em",
						textTransform: "uppercase",
						color: m.textTertiary
					},
					children: "Lanes"
				}), /* @__PURE__ */ i("span", {
					style: {
						fontFamily: h.mono,
						fontSize: "11px",
						color: m.textQuaternary
					},
					children: [f, " parallel"]
				})]
			}),
			/* @__PURE__ */ i("div", {
				className: "amp-scroll",
				style: {
					flex: 1,
					minHeight: 0,
					overflowY: "auto",
					padding: "6px"
				},
				children: [d.length === 0 && /* @__PURE__ */ r("div", {
					style: {
						fontFamily: h.ui,
						fontSize: "12px",
						color: m.textTertiary,
						textAlign: "center",
						padding: "16px 12px"
					},
					children: "No lanes launched yet"
				}), d.map(([e, t]) => /* @__PURE__ */ r(A, {
					laneId: e,
					lane: t,
					isSelected: a === e,
					nowSeconds: s,
					onSelect: o
				}, e))]
			}),
			/* @__PURE__ */ i("div", {
				style: {
					flexShrink: 0,
					borderTop: `1px solid ${m.borderSubtle}`,
					padding: "10px 14px",
					display: "flex",
					flexDirection: "column",
					gap: "6px"
				},
				children: [/* @__PURE__ */ r("div", {
					style: {
						fontSize: "11px",
						letterSpacing: "0.08em",
						textTransform: "uppercase",
						color: m.textTertiary
					},
					children: "Manager"
				}), /* @__PURE__ */ r("div", {
					"data-testid": "manager-card",
					onClick: () => o(p),
					style: {
						padding: "8px 10px",
						borderRadius: "6px",
						cursor: "pointer",
						transition: "all 120ms ease-out",
						border: `1px solid ${g ? "rgba(91, 108, 240, 0.45)" : m.borderSubtle}`,
						background: g ? m.surface3 : "transparent"
					},
					children: /* @__PURE__ */ i("div", {
						style: {
							display: "flex",
							alignItems: "center",
							gap: "8px",
							fontSize: "12.5px",
							color: m.textPrimary
						},
						children: [
							/* @__PURE__ */ r("span", { style: {
								width: "6px",
								height: "6px",
								borderRadius: "50%",
								background: m.running,
								flexShrink: 0
							} }),
							/* @__PURE__ */ i("span", {
								style: { flex: 1 },
								children: ["orchestrating", c ? ` \u00b7 ${c.done}/${c.total} todos` : ""]
							}),
							/* @__PURE__ */ i("span", {
								style: {
									fontFamily: h.mono,
									fontSize: "11px",
									color: m.textTertiary
								},
								children: [l, " calls"]
							})
						]
					})
				})]
			})
		]
	});
}
//#endregion
//#region src/components/Timeline.tsx
var M = 132;
function N(e) {
	return Math.max(300, e + 10);
}
function P(e, t) {
	return `${e / t * 100}%`;
}
function F(e) {
	let t = [];
	for (let n = 0; n < 5; n++) t.push(C(e / 5 * n));
	return t.push("now"), t;
}
function I({ lanes: e, managerSpans: t, showManagerTrack: a, elapsedSeconds: o, selectedId: s, onSelect: c }) {
	S();
	let l = N(o), u = Object.entries(e), [d, f] = n(null);
	return /* @__PURE__ */ i("div", {
		"data-testid": "timeline",
		style: {
			flexShrink: 0,
			borderBottom: `1px solid ${m.borderSubtle}`,
			background: m.void
		},
		children: [
			/* @__PURE__ */ i("div", {
				style: {
					display: "flex",
					alignItems: "center",
					justifyContent: "space-between",
					gap: "12px",
					flexWrap: "wrap",
					padding: "10px 14px 8px"
				},
				children: [/* @__PURE__ */ r("span", {
					style: {
						fontSize: "11px",
						letterSpacing: "0.08em",
						textTransform: "uppercase",
						color: m.textTertiary,
						whiteSpace: "nowrap"
					},
					children: "Timeline"
				}), /* @__PURE__ */ i("div", {
					style: {
						display: "flex",
						alignItems: "center",
						gap: "14px",
						flexWrap: "wrap",
						fontSize: "10.5px",
						color: m.textQuaternary,
						whiteSpace: "nowrap"
					},
					children: [
						/* @__PURE__ */ i("span", {
							style: {
								display: "flex",
								alignItems: "center",
								gap: "5px"
							},
							children: [/* @__PURE__ */ r("span", { style: {
								width: "8px",
								height: "8px",
								borderRadius: "2px",
								background: x(m.running, .35),
								border: `1px solid ${m.running}`
							} }), "running"]
						}),
						/* @__PURE__ */ i("span", {
							style: {
								display: "flex",
								alignItems: "center",
								gap: "5px"
							},
							children: [/* @__PURE__ */ r("span", { style: {
								width: "8px",
								height: "8px",
								borderRadius: "2px",
								background: x(m.done, .25),
								border: `1px solid ${m.done}`
							} }), "done"]
						}),
						/* @__PURE__ */ i("span", {
							style: {
								display: "flex",
								alignItems: "center",
								gap: "5px"
							},
							children: [/* @__PURE__ */ r("span", { style: {
								width: "8px",
								height: "8px",
								borderRadius: "2px",
								background: x(m.blocked, .25),
								border: `1px solid ${m.blocked}`
							} }), "needs input"]
						}),
						/* @__PURE__ */ i("span", {
							style: {
								display: "flex",
								alignItems: "center",
								gap: "5px"
							},
							children: [/* @__PURE__ */ r("span", { style: {
								width: "3px",
								height: "9px",
								background: m.textTertiary
							} }), "tool call"]
						})
					]
				})]
			}),
			u.length === 0 && !a && /* @__PURE__ */ r("div", {
				"data-testid": "timeline-empty-state",
				style: {
					padding: "12px 14px 20px",
					fontSize: "12px",
					color: m.textTertiary,
					textAlign: "center"
				},
				children: "Timeline will appear when the manager begins working"
			}),
			(u.length > 0 || a) && /* @__PURE__ */ i("div", {
				style: {
					display: "flex",
					padding: "0 14px 12px",
					overflow: "hidden"
				},
				children: [/* @__PURE__ */ r("div", { style: {
					width: M,
					flexShrink: 0
				} }), /* @__PURE__ */ i("div", {
					style: {
						flex: 1,
						minWidth: 0,
						position: "relative",
						overflow: "hidden"
					},
					children: [
						/* @__PURE__ */ r("div", {
							style: {
								display: "flex",
								justifyContent: "space-between",
								gap: "4px",
								fontFamily: h.mono,
								fontSize: "10px",
								color: m.textQuaternary,
								borderBottom: `1px solid ${m.borderSubtle}`,
								paddingBottom: "4px",
								marginBottom: "6px",
								overflow: "hidden"
							},
							children: F(o).map((e, t) => /* @__PURE__ */ r("span", {
								style: {
									minWidth: 0,
									overflow: "hidden",
									whiteSpace: "nowrap"
								},
								children: e
							}, t))
						}),
						a && /* @__PURE__ */ i("div", {
							"data-testid": "timeline-manager-row",
							onClick: () => c("__manager__"),
							style: {
								position: "relative",
								display: "flex",
								alignItems: "center",
								height: "28px",
								cursor: "pointer"
							},
							children: [
								/* @__PURE__ */ i("div", {
									onClick: () => c("__manager__"),
									style: {
										position: "absolute",
										left: `-${M}px`,
										width: "126px",
										overflow: "hidden",
										whiteSpace: "nowrap",
										fontFamily: h.mono,
										fontSize: "11px",
										color: s === "__manager__" ? m.textPrimary : m.textSecondary,
										display: "flex",
										alignItems: "center",
										gap: "6px",
										cursor: "pointer"
									},
									children: [/* @__PURE__ */ r("span", { style: {
										width: "6px",
										height: "6px",
										borderRadius: "50%",
										background: m.running,
										flexShrink: 0
									} }), "manager"]
								}),
								/* @__PURE__ */ r("div", {
									onClick: () => c("__manager__"),
									style: {
										position: "relative",
										flex: 1,
										height: "18px",
										borderRadius: "3px",
										background: "rgba(36, 36, 36, 0.6)",
										cursor: "pointer"
									},
									children: t.map((e, t) => {
										let n = e.start, i = e.end ?? o, a = d === t;
										return /* @__PURE__ */ r("div", {
											"data-testid": `manager-span-${t}`,
											onClick: (e) => {
												e.stopPropagation(), f((e) => e === t ? null : t);
											},
											style: {
												position: "absolute",
												top: "2px",
												bottom: "2px",
												borderRadius: "2px",
												left: P(n, l),
												width: P(Math.max(1, i - n), l),
												background: x(m.running, .35),
												border: `1px solid ${a ? m.cyanHot : m.running}`,
												cursor: e.label ? "pointer" : "default"
											}
										}, t);
									})
								}),
								d !== null && t[d] && /* @__PURE__ */ r("div", {
									"data-testid": "manager-span-popover",
									onClick: () => f(null),
									style: {
										position: "absolute",
										top: "30px",
										right: 0,
										zIndex: 5,
										background: m.surface3,
										border: `1px solid ${m.borderAccent}`,
										borderRadius: "4px",
										padding: "8px 10px",
										fontFamily: h.mono,
										fontSize: "10.5px",
										color: m.textPrimary,
										cursor: "pointer",
										maxWidth: "320px"
									},
									children: t[d].label ?? "tool call"
								})
							]
						}),
						u.map(([e, t]) => {
							let n = s === e, a = t.end ?? o, u = _[t.status], d = t.status === "running" ? .28 : .2;
							return /* @__PURE__ */ i("div", {
								"data-testid": `timeline-row-${e}`,
								onClick: () => c(e),
								style: {
									position: "relative",
									display: "flex",
									alignItems: "center",
									height: "28px",
									cursor: "pointer",
									opacity: n ? 1 : .72
								},
								children: [/* @__PURE__ */ i("div", {
									style: {
										position: "absolute",
										left: `-${M}px`,
										width: "126px",
										display: "flex",
										alignItems: "center",
										gap: "6px",
										fontFamily: h.mono,
										fontSize: "11px",
										overflow: "hidden",
										textOverflow: "ellipsis",
										whiteSpace: "nowrap",
										color: n ? m.textPrimary : m.textSecondary
									},
									children: [/* @__PURE__ */ r("span", { style: {
										width: "6px",
										height: "6px",
										borderRadius: "50%",
										background: u,
										flexShrink: 0,
										...t.status === "running" ? { animation: "goal-batch-pulse 1.8s ease-in-out infinite" } : {}
									} }), t.short]
								}), /* @__PURE__ */ i("div", {
									style: {
										position: "relative",
										flex: 1,
										height: "18px",
										borderRadius: "3px",
										background: "rgba(36, 36, 36, 0.45)"
									},
									children: [
										/* @__PURE__ */ r("div", {
											"data-testid": `timeline-bar-${e}`,
											style: {
												position: "absolute",
												top: 0,
												bottom: 0,
												borderRadius: "3px",
												left: P(t.start, l),
												width: P(Math.max(1, a - t.start), l),
												background: x(u, d),
												border: `1px solid ${u}`,
												...n ? { boxShadow: "0 0 0 1px rgba(91, 108, 240, 0.25)" } : {}
											}
										}),
										t.ticks.map((t, n) => /* @__PURE__ */ r("div", {
											"data-testid": `timeline-tick-${e}-${n}`,
											style: {
												position: "absolute",
												top: "4px",
												bottom: "4px",
												width: "2px",
												borderRadius: "1px",
												background: "rgba(230, 230, 230, 0.45)",
												left: P(t, l)
											}
										}, n)),
										t.retry != null && /* @__PURE__ */ r("div", {
											"data-testid": `timeline-retry-${e}`,
											style: {
												position: "absolute",
												top: 0,
												bottom: 0,
												borderRadius: "3px",
												left: P(t.retry, l),
												width: P(Math.max(1, o - t.retry), l),
												background: x(m.blocked, .18),
												border: `1px dashed ${m.blocked}`
											}
										})
									]
								})]
							}, e);
						}),
						/* @__PURE__ */ r("div", {
							"data-testid": "now-line",
							style: {
								position: "absolute",
								top: "18px",
								bottom: 0,
								width: "1px",
								background: m.running,
								opacity: .8,
								left: P(o, l)
							}
						})
					]
				})]
			})
		]
	});
}
//#endregion
//#region src/components/ActivityFeed.tsx
function L({ entries: e }) {
	let [t, a] = n(/* @__PURE__ */ new Set());
	function o(e) {
		a((t) => {
			let n = new Set(t);
			return n.has(e) ? n.delete(e) : n.add(e), n;
		});
	}
	return e.length === 0 ? /* @__PURE__ */ r("div", {
		style: {
			fontFamily: h.ui,
			fontSize: "12px",
			color: m.textTertiary,
			textAlign: "center",
			padding: "20px 14px"
		},
		children: "No activity yet"
	}) : /* @__PURE__ */ r("div", {
		"data-testid": "activity-feed",
		children: e.map((e, n) => {
			let a = v[e.kind] ?? v.status, s = !!e.detail, c = s && t.has(n);
			return /* @__PURE__ */ i("div", { children: [/* @__PURE__ */ i("div", {
				"data-testid": "activity-entry",
				onClick: s ? () => o(n) : void 0,
				style: {
					display: "flex",
					alignItems: "center",
					gap: "10px",
					padding: "5px 14px",
					cursor: s ? "pointer" : "default"
				},
				children: [
					/* @__PURE__ */ r("span", {
						style: {
							fontFamily: h.mono,
							fontSize: "11px",
							color: m.textQuaternary,
							fontVariantNumeric: "tabular-nums",
							flexShrink: 0
						},
						children: w(e.time)
					}),
					/* @__PURE__ */ r("span", {
						"data-testid": "activity-entry-tag",
						style: {
							flexShrink: 0,
							width: "62px",
							textAlign: "center",
							fontSize: "9.5px",
							fontWeight: 600,
							letterSpacing: "0.05em",
							textTransform: "uppercase",
							padding: "2px 0",
							borderRadius: "3px",
							background: a.bg,
							border: `1px solid ${a.border}`,
							color: a.fg
						},
						children: e.kind
					}),
					/* @__PURE__ */ r("span", {
						style: {
							flex: 1,
							fontSize: "13px",
							lineHeight: 1.5,
							color: e.kind === "error" ? "#f87171" : m.textSecondary
						},
						children: e.text
					}),
					s && /* @__PURE__ */ r("span", {
						style: {
							fontSize: "8px",
							color: m.textQuaternary,
							flexShrink: 0
						},
						children: c ? "▲" : "▼"
					})
				]
			}), c && /* @__PURE__ */ r("pre", {
				"data-testid": "activity-entry-detail",
				style: {
					margin: "2px 14px 8px 74px",
					padding: "10px 12px",
					background: m.surface1,
					border: `1px solid ${m.borderDim}`,
					borderLeft: `2px solid ${m.cyan}`,
					borderRadius: "6px",
					fontFamily: h.mono,
					fontSize: "11.5px",
					lineHeight: 1.6,
					color: m.textSecondary,
					whiteSpace: "pre-wrap"
				},
				children: e.detail
			})] }, n);
		})
	});
}
//#endregion
//#region src/components/DiffList.tsx
function R({ files: e }) {
	if (e.length === 0) return /* @__PURE__ */ r("div", {
		style: {
			fontFamily: h.ui,
			fontSize: "12px",
			color: m.textTertiary,
			textAlign: "center",
			padding: "20px 14px"
		},
		children: "No file changes yet"
	});
	let t = Math.max(1, ...e.map((e) => e.add + e.del));
	return /* @__PURE__ */ r("div", {
		"data-testid": "diff-list",
		style: {
			padding: "4px 14px",
			display: "flex",
			flexDirection: "column",
			gap: "6px"
		},
		children: e.map((e) => {
			let n = Math.max(4, (e.add + e.del) / t * 100);
			return /* @__PURE__ */ i("div", {
				"data-testid": `diff-file-${e.path}`,
				style: {
					display: "flex",
					alignItems: "center",
					gap: "12px",
					padding: "8px 10px",
					border: `1px solid ${m.borderDim}`,
					borderRadius: "6px",
					background: m.surface1,
					fontFamily: h.mono,
					fontSize: "12px"
				},
				children: [
					/* @__PURE__ */ r("span", {
						style: {
							flex: 1,
							color: m.textPrimary,
							overflow: "hidden",
							textOverflow: "ellipsis",
							whiteSpace: "nowrap"
						},
						children: e.path
					}),
					/* @__PURE__ */ i("span", {
						style: { color: m.diffAdd },
						children: ["+", e.add]
					}),
					/* @__PURE__ */ i("span", {
						style: { color: m.diffDel },
						children: ["−", e.del]
					}),
					/* @__PURE__ */ r("span", { style: {
						display: "inline-block",
						height: "3px",
						borderRadius: "2px",
						background: m.diffAdd,
						width: `${n}px`,
						opacity: .7
					} })
				]
			}, e.path);
		})
	});
}
//#endregion
//#region src/components/TabPanel.tsx
function z({ focusTitle: e, focusBranch: t, entries: a, diffFiles: o, terminal: s }) {
	let [c, l] = n("Activity"), u = [
		{
			name: "Activity",
			badge: a.length
		},
		{
			name: "Diff",
			badge: o.length
		},
		{ name: "Terminal" }
	];
	return /* @__PURE__ */ i("div", {
		style: {
			flex: 1,
			minHeight: 0,
			display: "flex",
			flexDirection: "column"
		},
		children: [/* @__PURE__ */ i("div", {
			"data-testid": "tab-bar",
			style: {
				flexShrink: 0,
				display: "flex",
				alignItems: "center",
				gap: "2px",
				padding: "0 14px",
				borderBottom: `1px solid ${m.borderSubtle}`
			},
			children: [u.map(({ name: e, badge: t }) => {
				let n = c === e;
				return /* @__PURE__ */ i("div", {
					"data-testid": `tab-${e.toLowerCase()}`,
					onClick: () => l(e),
					style: {
						padding: "9px 12px",
						fontSize: "12.5px",
						cursor: "pointer",
						transition: "all 120ms ease-out",
						borderBottom: `2px solid ${n ? m.cyan : "transparent"}`,
						color: n ? m.textPrimary : m.textTertiary
					},
					children: [e, t !== void 0 && t > 0 && /* @__PURE__ */ r("span", {
						style: {
							marginLeft: "6px",
							padding: "1px 5px",
							borderRadius: "8px",
							background: m.surface3,
							fontFamily: h.mono,
							fontSize: "9.5px",
							color: m.textSecondary
						},
						children: t
					})]
				}, e);
			}), /* @__PURE__ */ i("div", {
				style: {
					marginLeft: "auto",
					minWidth: 0,
					display: "flex",
					alignItems: "center",
					gap: "8px",
					overflow: "hidden",
					fontFamily: h.mono,
					fontSize: "11px",
					color: m.textTertiary
				},
				children: [/* @__PURE__ */ r("span", {
					style: {
						whiteSpace: "nowrap",
						overflow: "hidden",
						textOverflow: "ellipsis"
					},
					children: e
				}), /* @__PURE__ */ r("span", {
					style: {
						color: m.textQuaternary,
						whiteSpace: "nowrap",
						overflow: "hidden",
						textOverflow: "ellipsis"
					},
					children: t
				})]
			})]
		}), /* @__PURE__ */ i("div", {
			className: "amp-scroll",
			style: {
				flex: 1,
				minHeight: 0,
				overflowY: "auto",
				padding: "8px 0"
			},
			children: [
				c === "Activity" && /* @__PURE__ */ r(L, { entries: a }),
				c === "Diff" && /* @__PURE__ */ r(R, { files: o }),
				c === "Terminal" && /* @__PURE__ */ r("pre", {
					"data-testid": "terminal-view",
					style: {
						margin: "0 14px",
						padding: "12px 14px",
						background: m.surface1,
						border: `1px solid ${m.borderDim}`,
						borderRadius: "8px",
						fontFamily: h.mono,
						fontSize: "12px",
						lineHeight: 1.7,
						color: m.textSecondary,
						whiteSpace: "pre-wrap"
					},
					children: s
				})
			]
		})]
	});
}
//#endregion
//#region src/components/Inspector.tsx
function B({ visible: e = !0, attention: t, focusTitle: n, facts: a, toolMix: o, decisions: s, onAttentionAction: c }) {
	if (S(), !e) return null;
	let l = Math.max(1, ...o.map(([, e]) => e));
	return /* @__PURE__ */ i("div", {
		"data-testid": "inspector",
		className: "amp-scroll",
		style: {
			width: "292px",
			flexShrink: 0,
			borderLeft: `1px solid ${m.borderSubtle}`,
			background: m.void,
			overflowY: "auto",
			display: "flex",
			flexDirection: "column"
		},
		children: [
			t && /* @__PURE__ */ i("div", {
				"data-testid": "attention-alert",
				style: {
					margin: "10px",
					padding: "12px",
					border: `1px solid ${m.borderAlarm}`,
					background: "rgba(245, 158, 11, 0.08)",
					borderRadius: "8px",
					animation: "goal-batch-slide-in 200ms ease-out"
				},
				children: [
					/* @__PURE__ */ r("div", {
						style: {
							display: "flex",
							alignItems: "center",
							gap: "6px",
							fontSize: "11px",
							letterSpacing: "0.06em",
							textTransform: "uppercase",
							color: "#fbbf24",
							marginBottom: "6px"
						},
						children: "needs your input"
					}),
					/* @__PURE__ */ r("div", {
						style: {
							fontFamily: h.mono,
							fontSize: "12px",
							color: m.textPrimary,
							marginBottom: "4px"
						},
						children: t.laneId
					}),
					/* @__PURE__ */ r("div", {
						style: {
							fontSize: "12.5px",
							lineHeight: 1.55,
							color: m.textSecondary
						},
						children: t.text
					}),
					/* @__PURE__ */ i("div", {
						style: {
							display: "flex",
							gap: "6px",
							marginTop: "10px"
						},
						children: [/* @__PURE__ */ r("button", {
							type: "button",
							onClick: () => c?.("resolve"),
							style: {
								flex: 1,
								padding: "6px 10px",
								background: m.cyan,
								border: `1px solid ${m.cyan}`,
								borderRadius: "4px",
								color: "#fff",
								fontFamily: "inherit",
								fontSize: "12px",
								fontWeight: 500,
								cursor: "pointer"
							},
							children: "Resolve"
						}), /* @__PURE__ */ r("button", {
							type: "button",
							onClick: () => c?.("allow"),
							style: {
								padding: "6px 10px",
								background: "transparent",
								border: `1px solid ${m.borderDim}`,
								borderRadius: "4px",
								color: m.textSecondary,
								fontFamily: "inherit",
								fontSize: "12px",
								cursor: "pointer"
							},
							children: "Allow"
						})]
					})
				]
			}),
			/* @__PURE__ */ i("div", {
				style: {
					padding: "12px 14px",
					borderBottom: `1px solid ${m.borderSubtle}`
				},
				children: [
					/* @__PURE__ */ r("div", {
						style: {
							fontSize: "11px",
							letterSpacing: "0.08em",
							textTransform: "uppercase",
							color: m.textTertiary,
							marginBottom: "8px"
						},
						children: "Lane detail"
					}),
					/* @__PURE__ */ r("div", {
						"data-testid": "inspector-focus-title",
						style: {
							fontFamily: h.mono,
							fontSize: "13px",
							color: m.textPrimary,
							marginBottom: "8px"
						},
						children: n
					}),
					a.map((e) => /* @__PURE__ */ i("div", {
						style: {
							display: "flex",
							alignItems: "baseline",
							justifyContent: "space-between",
							gap: "12px",
							padding: "3px 0",
							fontSize: "12px"
						},
						children: [/* @__PURE__ */ r("span", {
							style: { color: m.textTertiary },
							children: e.k
						}), /* @__PURE__ */ r("span", {
							style: {
								fontFamily: h.mono,
								fontSize: "11.5px",
								color: e.color ?? m.textSecondary
							},
							children: e.v
						})]
					}, e.k))
				]
			}),
			/* @__PURE__ */ i("div", {
				style: {
					padding: "12px 14px",
					borderBottom: `1px solid ${m.borderSubtle}`
				},
				children: [
					/* @__PURE__ */ r("div", {
						style: {
							fontSize: "11px",
							letterSpacing: "0.08em",
							textTransform: "uppercase",
							color: m.textTertiary,
							marginBottom: "10px"
						},
						children: "Tool mix"
					}),
					o.length === 0 && /* @__PURE__ */ r("div", {
						style: {
							fontSize: "12px",
							color: m.textTertiary
						},
						children: "No tool calls yet"
					}),
					o.map(([e, t]) => /* @__PURE__ */ i("div", {
						style: { marginBottom: "8px" },
						children: [/* @__PURE__ */ i("div", {
							style: {
								display: "flex",
								justifyContent: "space-between",
								fontFamily: h.mono,
								fontSize: "11.5px",
								color: m.textSecondary,
								marginBottom: "3px"
							},
							children: [/* @__PURE__ */ r("span", { children: e }), /* @__PURE__ */ r("span", {
								style: { color: m.textTertiary },
								children: t
							})]
						}), /* @__PURE__ */ r("div", {
							style: {
								height: "3px",
								borderRadius: "2px",
								background: m.surface3
							},
							children: /* @__PURE__ */ r("div", { style: {
								height: "3px",
								borderRadius: "2px",
								background: m.cyan,
								width: `${t / l * 100}%`
							} })
						})]
					}, e))
				]
			}),
			/* @__PURE__ */ i("div", {
				style: { padding: "12px 14px" },
				children: [
					/* @__PURE__ */ r("div", {
						style: {
							fontSize: "11px",
							letterSpacing: "0.08em",
							textTransform: "uppercase",
							color: m.textTertiary,
							marginBottom: "8px"
						},
						children: "Manager decisions"
					}),
					s.length === 0 && /* @__PURE__ */ r("div", {
						style: {
							fontSize: "12px",
							color: m.textTertiary
						},
						children: "No decisions logged yet"
					}),
					s.map((e, t) => /* @__PURE__ */ i("div", {
						style: {
							display: "flex",
							gap: "8px",
							padding: "6px 0",
							borderBottom: `1px solid ${m.borderSubtle}`
						},
						children: [/* @__PURE__ */ r("span", {
							style: {
								fontFamily: h.mono,
								fontSize: "10.5px",
								color: m.textQuaternary,
								flexShrink: 0,
								paddingTop: "2px"
							},
							children: w(e.time)
						}), /* @__PURE__ */ r("span", {
							style: {
								fontSize: "12px",
								lineHeight: 1.5,
								color: m.textSecondary
							},
							children: e.text
						})]
					}, t))
				]
			})
		]
	});
}
//#endregion
//#region src/components/StatusBar.tsx
function V({ isLive: e, model: t, inputTokens: n, outputTokens: a, toolCallTotal: o, hint: s }) {
	return S(), /* @__PURE__ */ i("div", {
		"data-testid": "status-bar",
		style: {
			height: "26px",
			flexShrink: 0,
			display: "flex",
			alignItems: "center",
			gap: "16px",
			padding: "0 14px",
			borderTop: `1px solid ${m.borderSubtle}`,
			background: m.surface1,
			fontFamily: h.mono,
			fontSize: "10.5px",
			color: m.textTertiary
		},
		children: [
			/* @__PURE__ */ i("span", {
				style: {
					display: "flex",
					alignItems: "center",
					gap: "5px"
				},
				children: [/* @__PURE__ */ r("span", { style: {
					width: "6px",
					height: "6px",
					borderRadius: "50%",
					background: m.running,
					display: "inline-block",
					...e ? { animation: "goal-batch-pulse 1.8s ease-in-out infinite" } : {}
				} }), "live"]
			}),
			/* @__PURE__ */ r("span", { children: t }),
			/* @__PURE__ */ i("span", {
				style: { fontVariantNumeric: "tabular-nums" },
				children: [
					"↑",
					" ",
					f(n),
					" ",
					"↓",
					" ",
					f(a)
				]
			}),
			/* @__PURE__ */ i("span", {
				style: { fontVariantNumeric: "tabular-nums" },
				children: [o, " tool calls"]
			}),
			s && /* @__PURE__ */ r("span", {
				style: { marginLeft: "auto" },
				children: s
			})
		]
	});
}
//#endregion
//#region src/components/GoalBatchViewport.tsx
function H(e, t) {
	if (e) {
		let t = e.split("/").filter(Boolean), n = t[t.length - 2];
		if (n) return n;
	}
	return t ?? "workspace";
}
function U(e) {
	return e.map((e) => ({
		time: e.time,
		text: e.text,
		detail: e.detail,
		kind: e.type === "dispatch" || e.type === "result" || e.type === "error" || e.type === "status" ? e.type : "status"
	}));
}
function W({ state: t, events: o, status: s }) {
	let c = e(() => l(o ?? [], a(t)), [o, t]), u = T(c.lanes), d = Object.keys(u), [f, p] = n(null), h = f ?? d[0] ?? "__manager__", g = h === "__manager__" ? void 0 : u[h], v = c.elapsed_seconds, y = H(c.batch?.manifest_path, c.batch?.batch), b = s === "running" || s === "starting", x = (s ?? "running").replace(/_/g, " "), S = d.filter((e) => u[e].status === "done").length, w = d.filter((e) => u[e].status === "running").length, O = d.filter((e) => u[e].status === "blocked").length, k = d.filter((e) => u[e].status === "failed").length, A = c.batch?.lane_count ?? d.length, M = Math.max(0, A - d.length), N = [
		{
			label: "done",
			n: S,
			color: _.done
		},
		{
			label: "running",
			n: w,
			color: _.running
		},
		{
			label: "needs input",
			n: O,
			color: _.blocked
		},
		{
			label: "queued",
			n: M,
			color: m.textQuaternary
		}
	];
	k > 0 && N.push({
		label: "failed",
		n: k,
		color: _.failed
	});
	let P = c.timeline.find((e) => e.id === "manager")?.spans ?? [], F = P.length, L = c.tool_mix.manager ?? [], R = U(c.narrative), W = g ? g.id : "manager", G = g ? g.branch : "main", K = g ? g.entries : R, q = g ? g.diff_files : [], J = g ? g.terminal : "", Y = g ? g.tool_mix.length > 0 ? g.tool_mix : c.tool_mix[h] ?? [] : L, X = g ? [
		{
			k: "status",
			v: g.status,
			color: _[g.status]
		},
		{
			k: "elapsed",
			v: C(Math.max(0, (g.end ?? v) - g.start))
		},
		{
			k: "model",
			v: g.model,
			color: "#c084fc"
		},
		{
			k: "worktree",
			v: g.branch
		},
		{
			k: "diff",
			v: g.diff
		},
		{
			k: "tool calls",
			v: String(g.calls)
		}
	] : [
		{
			k: "status",
			v: "orchestrating",
			color: m.textAccent
		},
		{
			k: "elapsed",
			v: C(v)
		},
		{
			k: "lanes",
			v: `${d.length} dispatched`
		}
	], Z = d.map((e) => u[e]).find((e) => e.status === "blocked"), Q = Z ? {
		laneId: Z.id,
		text: Z.verdict ?? Z.step
	} : void 0, $ = d.reduce((e, t) => e + u[t].calls, 0) + F;
	return /* @__PURE__ */ i("div", {
		"data-testid": "goal-batch-viewport",
		style: {
			height: "100%",
			width: "100%",
			display: "flex",
			flexDirection: "column",
			background: m.void,
			color: m.textPrimary,
			overflow: "hidden"
		},
		children: [
			/* @__PURE__ */ r(E, {
				repoName: y,
				isLive: b,
				statusLabel: x,
				elapsedSeconds: v
			}),
			/* @__PURE__ */ r(D, {
				taskPreview: c.task_preview,
				tallies: N
			}),
			/* @__PURE__ */ i("div", {
				style: {
					flex: 1,
					minHeight: 0,
					display: "flex"
				},
				children: [
					/* @__PURE__ */ r(j, {
						lanes: u,
						laneCount: c.batch?.lane_count,
						selectedId: h,
						onSelect: p,
						nowSeconds: v,
						managerCalls: F
					}),
					/* @__PURE__ */ i("div", {
						style: {
							flex: 1,
							minWidth: 0,
							display: "flex",
							flexDirection: "column",
							minHeight: 0
						},
						children: [/* @__PURE__ */ r(I, {
							lanes: u,
							managerSpans: P,
							showManagerTrack: !0,
							elapsedSeconds: v,
							selectedId: h,
							onSelect: p
						}), /* @__PURE__ */ r(z, {
							focusTitle: W,
							focusBranch: G,
							entries: K,
							diffFiles: q,
							terminal: J
						})]
					}),
					/* @__PURE__ */ r(B, {
						visible: !0,
						attention: Q,
						focusTitle: W,
						facts: X,
						toolMix: Y,
						decisions: c.decisions
					})
				]
			}),
			/* @__PURE__ */ r(V, {
				isLive: b,
				model: g?.model ?? "manager",
				inputTokens: 0,
				outputTokens: 0,
				toolCallTotal: $,
				hint: "click a lane to focus \\u00b7 click an entry to expand"
			})
		]
	});
}
//#endregion
//#region src/index.tsx
var G = W;
//#endregion
export { W as GoalBatchViewport, G as default };
