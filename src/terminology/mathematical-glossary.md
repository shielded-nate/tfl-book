# Mathematical Glossary

This page defines the mathematical symbols used in the [Crosslink](../design/crosslink.md) section of this book, including all of its subsections. Symbols are grouped by topic. If a definition here differs from [The Crosslink 2 Construction](../design/crosslink/construction.md), that page takes precedence.

Some letters have more than one meaning: for example, $S$ can be a time series, a set of voting units, or a snapshot. [Variables](#variables) lists every meaning of each letter.

Symbols used only for older designs, rejected ideas, or quotations from other papers are listed separately: see [Crosslink 1 and potential changes](#crosslink-1-and-potential-changes) and [Symbols from other papers](#symbols-from-other-papers).

## Protocols and name prefixes

| Symbol | Definition |
|---|---|
| $\star$ | A placeholder for the name of a protocol. As a prefix, “$\star$‑” marks a concept as belonging to that protocol, as in “$\star$‑block”. It is also a wildcard: “$\star$bc” means either origbc or bc. |
| $\Pi$, $\Pi_{\star}$ | A protocol; the protocol named $\star$. |
| $\Pi_{\origbft}$ | The original BFT protocol, before Crosslink’s modifications. |
| $\Pi_{\bft}$, $\Pi_{\mathsf{bft}}$ | The BFT protocol used in Crosslink, obtained by modifying $\Pi_{\origbft}$. In discussions of Snap‑and‑Chat, its BFT protocol. |
| $\Pi_{\starbft}$ | Either of $\Pi_{\origbft}$ or $\Pi_{\bft}$. The subscript is also written $\star\bft$. |
| $\Pi_{\origbc}$ | The original best‑chain protocol (for example, Proof‑of‑Work), before Crosslink’s modifications. |
| $\Pi_{\bc}$, $\Pi_{\mathsf{bc}}$ | The best‑chain protocol used in Crosslink, obtained by modifying $\Pi_{\origbc}$. |
| $\Pi_{\starbc}$ | Either of $\Pi_{\origbc}$ or $\Pi_{\bc}$. |
| $\Pi_{\lc}$ | The “longest chain” protocol of Snap‑and‑Chat, which corresponds roughly to $\Pi_{\bc}$. See [this terminology note](../design/crosslink/the-arguments-for-bounded-availability-and-finality-overrides.md#terminology-note). |

## Parameters

| Symbol | Definition |
|---|---|
| $\sigma$ | The bc‑confirmation‑depth: the number of blocks that must follow a bc‑block before it is treated as confirmed. It is a positive integer, the same for all nodes. See [Parameters](../design/crosslink/construction.md#parameters). |
| $\mu$, $\mu_i$ | The bc‑confirmation‑depth that a node (specifically, node $i$) chooses for its bounded‑available chain, with $0 < \mu \leq \sigma$. A smaller $\mu$ gives lower latency but a greater risk of rollback. For another use, see $(\delta, \mu)$ under [Potential changes](#potential-changes). |
| $L$ | The finalization gap bound: the greatest [finality depth](#finality) a bc‑block can have without being required to be a stalled block. It must be significantly greater than $\sigma$; in practice, at least $2\sigma$. For the use of $L$ as a time, see [Symbols from other papers](#symbols-from-other-papers). |

## Types and values

| Symbol | Definition |
|---|---|
| $\Time$ | The totally ordered type of times, with minimum value $0$. All executions start at time $0$. |
| $\Node$ | The type of nodes, i.e. participants in a protocol. |
| $\starblock$, $\star\bftblock$, $\star\bcblock$, $\bcblock$ | The types of blocks of $\Pi_{\star}$, $\Pi_{\starbft}$, $\Pi_{\starbc}$, and $\Pi_{\bc}$ respectively. |
| $\starchain$, $\bcchain$ | The types of chains of $\Pi_{\star}$ and $\Pi_{\bc}$. A chain is a nonempty sequence of blocks starting at genesis. It is identified with the block at its tip, so a block can be used wherever a chain is expected, and vice versa. |
| $\bcvalidchain$, $\star\bcvalidchain$ | The type of chains in which every block is bc‑block‑valid (respectively, $\star$bc‑block‑valid). |
| $\Score$ | The type of chain scores, with a strict total ordering $<$. |
| $\boolean$, $\true$, $\false$ | The type of truth values, and its two values. |
| $\mathbb{N}$, $\mathbb{N}^+$ | The natural numbers including $0$; the positive integers. |
| $\bot$ | “Bottom”: the result of a function that has no meaningful output. For example, $\star\bftlastfinal(C) = \bot$ when $C$ is not $\star$bft‑block‑valid. |
| $\null$ | The distinguished “null” value, used for the $\headersbc$ field of the genesis bft‑block. |

## Blocks and chains

| Symbol | Definition |
|---|---|
| $\Origin_{\star}$ | The genesis block of $\Pi_{\star}$; for example, $\Origin_{\bc}$ and $\Origin_{\bft}$. |
| $C \trunc_{\star}^k$ | The $\star$‑chain $C$ with its last $k$ blocks removed, or just $\Origin_{\star}$ if $C$ has $k$ or fewer blocks. Thus $H \trunc_{\bc}^1$ is the parent of a non‑genesis bc‑block $H$, and $H \trunc_{\bc}^\sigma$ is the latest block that is $\sigma$‑confirmed relative to $H$. If $P$ is a $\star$bft‑proposal with parent block $B$, then $P \trunc_{\starbft}^k$ means $B \trunc_{\starbft}^{k-1}$, for $k \geq 1$. The subscript may be omitted. |
| $B \preceq_{\star} C$ | $B$ is a prefix of $C$: $B$ is an ancestor of $C$, or $B = C$. Without a subscript, the type of chain is implied, or the operands are sequences or ledgers. |
| $B \not\preceq_{\star} C$ | $B$ is not a prefix of $C$. |
| $C \succeq B$ | The same as $B \preceq C$. |
| $B \;⪲_{\starbft}\; C$ | $C$ is a *strict* prefix of $B$: $C \preceq_{\starbft} B$ and $B \neq C$. (This reading is inferred from context; the text does not define the symbol.) |
| $B \agrees_{\star} C$ | $B$ *agrees with* $C$: either $B \preceq_{\star} C$ or $C \preceq_{\star} B$. The subscript may be omitted, as for $\preceq$. |
| $B \conflicts_{\star} C$ | $B$ *conflicts with* $C$: neither is a prefix of the other, i.e. they are on different forks. The subscript may be omitted, as for $\preceq$. |
| $\len(C)$ | The number of blocks in the chain $C$. |
| $\height(H)$ | The height of the block $H$ in its chain, counting up from genesis. Contrast with *depth*, which counts back from the tip, starting at $0$. |
| $\score(H)$ | The score of the $\star$bc‑valid‑chain with tip $H$. An honest node follows a chain with the highest score. For Proof‑of‑Work, this is accumulated work. |
| $\lastcommonancestor(A, B)$ | The last block that is an ancestor of, or equal to, each of $A$ and $B$. |
| $\iscoinbaseonlyblock(B)$ | Whether the $\star$bc‑block $B$ has exactly one transaction, which is a coinbase transaction. |
| $\mathcal{S}$ | The set of bc‑blocks that are both coinbase‑only blocks and stalled blocks. Used in the liveness argument of the [Security Analysis](../design/crosslink/security-analysis.md). |

## Fields and BFT proofs

| Symbol | Definition |
|---|---|
| $x\dot\mathsf{field}$ | The value of the field named $\mathsf{field}$ in $x$. |
| $H\dot\contextbft$ | The bft‑block that the header of bc‑block $H$ commits to. It is the context in which finality is judged. |
| $B\dot\headersbc$ | The sequence of exactly $\sigma$ bc‑headers in a bft‑proposal or non‑genesis bft‑block $B$, deepest first. They demonstrate that the snapshot was confirmed. See [Structural additions](../design/crosslink/construction.md#structural-additions). Also abbreviated as $\mathsf{headers}$. |
| $\mathsf{final\_bft}$ | A hypothetical field referring directly to a final bft‑block. Crosslink does not use it, because $\contextbft$ is sufficient. |
| $\proof_P$ | A notarization proof for the bft‑proposal $P$: evidence that ballots cast for $P$ satisfy the notarization rule, which requires at least two thirds of the voting units. |
| $(P, \proof_P)$ | The content of a $\star$bft‑block: a proposal and its notarization proof. The proposer signs this pair to make the block. |

## Finality

| Symbol | Definition |
|---|---|
| $\star\bftlastfinal(C)$ | The last ancestor of the $\star$bft‑block $C$ (possibly $C$ itself) that is final in the context of $C$; or $\bot$ if $C$ is not $\star$bft‑block‑valid. The $\Pi_{\bft}$ and $\Pi_{\origbft}$ versions are $\bftlastfinal$ and $\origbftlastfinal$. |
| $\LF(H)$ | “Last Final”: the last final bft‑block in the context given by bc‑block $H$, i.e. $\bftlastfinal(H\dot\contextbft)$. |
| $\snapshot(B)$ | The bc‑block that the bft‑block or bft‑proposal $B$ proposes to finalize. This is the parent of the first header in $B\dot\headersbc$, or $\Origin_{\bc}$ if $B\dot\headersbc = \null$. |
| $\snapshotlf{H}$ | The snapshot of the last final bft‑block, in the context given by bc‑block $H$. |
| $\candidate(H)$ | The candidate finalization point given by bc‑block $H$: the last common ancestor of $\snapshotlf{H}$ and $H \trunc_{\bc}^\sigma$. |
| $\finalitydepth(H)$ | How far bc‑block $H$ is ahead of the last final snapshot: $\height(H) - \height(\snapshotlf{H})$. Crosslink 1 and potential changes use variant definitions. |
| $\isstalledblock(H)$ | Whether bc‑block $H$ is a stalled block, i.e. one that is allowed in [Stalled Mode](../design/crosslink/construction.md#stalled-mode). |
| $\updatefin$ | The [algorithm](../design/crosslink/construction.md#locally-finalized-chain) by which a node updates its locally finalized chain. |
| $B_{\checkpoint}$ | A checkpointed bft‑block built into a release of the node software. |

## Views and time series

| Symbol | Definition |
|---|---|
| $S^t$ | The value $S(t)$ of the time series $S$ at time $t$. |
| $V_i^t$ | The value $V(i, t)$ of the view $V$ for node $i$ at time $t$. Leaving out $t$, as in $\ch_i$ or $\localfin_i$, means the time series for node $i$. |
| $\ch_i^t$ | The bc‑best‑chain of node $i$ at time $t$. In Snap‑and‑Chat, the node’s $\Pi_{\lc}$ chain. |
| $\localfin_i^t$ | The locally finalized bc‑chain of node $i$ at time $t$. It never rolls back. |
| $\localfin_i^{r \,\leq\, t}$ | The time series of node $i$’s locally finalized bc‑chains for times $r$ up to and including $t$. |
| $(\localba_\mu)_i^t$ | The locally bounded‑available bc‑chain of node $i$ at time $t$, for confirmation depth $\mu$: $\ch_i^t \trunc_{\bc}^\mu$ if that extends $\localfin_i^t$, otherwise $\localfin_i^t$. Also written $\localba_{i,\mu}^t$. |
| $\xlog$, $\xlog'$ | Transaction ledgers. |

## Voting

These symbols are used in the [Security Analysis](../design/crosslink/security-analysis.md), assuming the [one‑third bound on non‑honest voting](../design/crosslink/construction.md#one-third-bound).

| Symbol | Definition |
|---|---|
| $n_e$ | The total number of voting units for epoch $e$. At least $2n_e/3$ are needed for notarization. |
| $P_e$ | The only bft‑proposal‑valid proposal for epoch $e$. |
| $\mathcal{I}_e$ | The set of nodes that cast honest votes for $P_e$. |
| $t_{e,i}$ | The time at which node $i$ checked the voting condition for its votes in epoch $e$. |
| $t_e$ | The time of the first honest vote for $P_e$, i.e. the minimum of $t_{e,i}$ over all $i \in \mathcal{I}_e$. |

## Variables

A prime or a numeric subscript denotes another variable of the same kind. For example, $H'$, $H_1$, and $H_2$ are bc‑blocks.

| Symbol | Definition |
|---|---|
| $A$ | A block. |
| $B$ | A block, usually a bft‑block; or a bft‑proposal, when defining rules that apply to both. |
| $C$ | A block or chain; often a bft‑block used as the context for finality. |
| $D$ | A $\star$bft‑valid‑block that descends from, or is equal to, $C$. |
| $e$ | An epoch of the BFT protocol. In probability expressions such as $e^{-\Omega(\sqrt{\sigma})}$, the base of natural logarithms. |
| $f$ | A function applied to each block of a chain. In the discussion of Snap‑and‑Chat, the number of malicious nodes. |
| $g$ | A function from bc‑blocks to bft‑blocks. |
| $H$ | A bc‑block or header, or the bc‑chain with that block at its tip. |
| $h$, $i$, $j$ | Nodes. ($h$ is used for a node that is poorly connected to the network.) In quotations, $i$ and $j$ are players. |
| $I$ | The domain of a time series or sequence: either $\Time$ or a set of indices. |
| $k$ | A number of blocks, such as a depth or rollback length. In the discussion of [tail‑thrashing attacks](../design/crosslink/the-arguments-for-bounded-availability-and-finality-overrides.md#tail-thrashing-attacks), a finality gap bound. |
| $N$ | In $\updatefin$, the new candidate finalization point. |
| $n$ | The length of a block chain, in complexity bounds. Otherwise, the total number of nodes or players. |
| $P$ | A bft‑proposal. (In the quotation from [GKL2020], $P_1$ and $P_2$ are players.) |
| $p$ | A probability. In $\Pi_{\lc}(p)$, the probability that any given node gets to produce a block in any given time slot. |
| $r$, $s$, $t$, $u$ | Times. In $\updatefin$, $s$ is the time of the last update and $t$ is the time of the current one. In quotations, $r$ is a round. |
| $S$ | A time series or other function to blocks; a set of voting units; a sequence of bc‑chains (as the argument to $\textsf{san-ctx}$); or a snapshot. For the function $S(H)$, see [Potential changes](#potential-changes). |
| $T$ | The tip of a chain, or some transactions. In the quotation from [PSS2016], a number of records. |
| $U$ | The type of the values in a time series. |
| $V$ | A view: a function from a node and a time to a chain. |
| $X$, $Y$ | Blocks. |

## General notation

| Symbol | Definition |
|---|---|
| $x \typecolon T$ | $x$ has type $T$. |
| $T \rightarrow U$ | The type of functions from $T$ to $U$. |
| $T \times U$ | The type of pairs of a $T$ and a $U$. |
| $[T]$ | Where a type is expected: the type of sequences of $T$. |
| $x \mapsto y$ | The function that takes $x$ to $y$. |
| $f$ ∘ $g$ | The composition of functions: apply $g$, then $f$. |
| $x := y$ | $x$ is defined to be $y$. |
| $x \gets y$ | In an algorithm, assign $y$ to $x$. |
| $\mut x$ | In an algorithm, $x$ is mutable state that can be updated. |
| $[x]$ | The sequence containing only $x$. |
| $[f(X) \text{ for } X \preceq_{\star} Y]$ | The sequence of $f(X)$ for each block $X$ in chain order from genesis up to and including $Y$. |
| $[f(C) \text{ for } C \text{ in } S]$ | The sequence of $f(C)$ for each element $C$ of the sequence $S$, in order. |
| $x[k]$ | The element of sequence $x$ at index $k$, counting from $0$. |
| $x \,\vert\vert\, y$ | The concatenation of sequences $x$ and $y$. |
| $\vert x \vert$ | The length of the sequence $x$. |
| $\{ x : \ldots \}$ | The set of all $x$ satisfying the given condition. |
| $x \in S$ | $x$ is an element of $S$. |
| $S \union S'$, $S \intersection S'$ | The union and the intersection of sets $S$ and $S'$. |
| $x \setminus y$ | The elements of $x$ that are not in $y$. For ledgers, the transactions in $x$ that are not in $y$. |
| $x \preceq \{ y, z \}$ | $x \preceq y$ and $x \preceq z$. |
| $=$, $\neq$ | Equal to; not equal to. |
| $<$, $>$, $\leq$, $\geq$ | Comparison of numbers, times, or scores. |
| $u \gg t$ | $u$ is much greater than $t$. |
| $\min$, $\max$ | The least or greatest of a set of values. |
| $\sqrt{x}$ | The square root of $x$. |
| $O(\ldots)$, $\Omega(\ldots)$ | Asymptotic upper and lower bounds respectively, up to a constant factor. |
| $\log n$ | The logarithm of $n$. |
| $x \implies y$ | If $x$ then $y$. |
| $x \iff y$, iff | $x$ if and only if $y$. |
| ⟨ … ⟩ | A placeholder for a description in words. |
| $\TODO$ | Marks unfinished parts of the text. |

## Crosslink 1 and potential changes

These symbols are not part of the definition of Crosslink 2. They are used to describe Snap‑and‑Chat, Crosslink 1, the parts of the [Security Analysis](../design/crosslink/security-analysis.md) that have not been updated for Crosslink 2, and [Potential Changes to Crosslink](../design/crosslink/potential-changes.md).

### Ledgers

In Snap‑and‑Chat and Crosslink 1, ledgers are sequences of transactions, rather than chains of blocks. Subscripts $i$ and $\mu$ and superscript $t$ have the same meanings as for [views](#views-and-time-series). They may be left out to refer to a ledger in general.

| Symbol | Definition |
|---|---|
| $\LOG_{\fin,i}^t$, $\mathsf{LOG_{fin}}$ | The finalized ledger. In Crosslink 2, $\localfin_i^t$ takes its place. Also written $\LOG_{\fin,\mu,i}^t$ where it depends on $\mu$. |
| $\LOG_{\da,i}^t$ | The dynamically available ledger of Snap‑and‑Chat. |
| $\LOG_{\{\fin,\da\}}$ | Both of $\LOG_{\fin}$ and $\LOG_{\da}$. |
| $\LOG_{\ba,\mu,i}^t$ | The bounded‑available ledger. In Crosslink 2, $(\localba_\mu)_i^t$ takes its place. |
| $\LOG_{\mathrm{bda},\mu,i}^t$, $\mathsf{LOG_{bda}}$ | An earlier name for $\LOG_{\ba,\mu,i}^t$ (“bounded dynamically available”). |
| $\LOG_{\mathrm{opt}}$ | A proposed “optimistic” ledger to replace $\LOG_{\mathrm{bda}}$. |
| $\Ch_i^t$ | In Snap‑and‑Chat, the output of the BFT protocol for node $i$ at time $t$: an ordering of snapshots, i.e. a chain of chains. |
| $B\dot\ch$ | In Snap‑and‑Chat, the $\Pi_{\lc}$ snapshot referenced by the BFT block $B$. |
| $\sigma_{\mathrm{sac}}$ | The confirmation depth used by Snap‑and‑Chat, when comparing its latency with Crosslink. |
| $\tailhead(H)$ | The last common ancestor of $\snapshotlf{H}$ and $H$. In Crosslink 1, used to define $\finalitydepth(H)$. |

### Ledger extraction

| Symbol | Definition |
|---|---|
| $\textsf{chain-txns}(C)$ | The sequence of transactions in the chain $C$, starting from genesis. |
| $\mathsf{concat}$ | The concatenation of a sequence of sequences. |
| $\mathsf{last}$ | The last element of a sequence. |
| $\mathsf{sanitize}$ | Processes a sequence of transactions in order, dropping those that are not contextually valid (such as double‑spends). |
| $\textsf{bc-context}$ | The type of contexts that result from applying a sequence of transactions. |
| $\textsf{context-txns}$ | The sequence of transactions that have been applied in a context. |
| $\textsf{san-ctx}(S)$ | The context obtained by concatenating the transactions of each bc‑chain in the sequence $S$, and sanitizing the result. |
| $\fin(H)$, $\textsf{fin}$ | As a function: the sequence of snapshots of all bft‑blocks up to and including $\LF(H \trunc_{\bc}^\sigma)$. Not to be confused with the Crosslink 2 chain $\localfin_i^t$. |
| $\textsf{fin-ctx}(H)$ | The finalized context, $\textsf{san-ctx}(\fin(H))$. |
| $\textsf{ba-ctx}(H, \mu)$ | The bounded‑available context, $\textsf{san-ctx}(\fin(H) \,\vert\vert\, [H \trunc_{\bc}^\mu])$. |
| $\textsf{bda-ctx}(H, \mu)$ | An earlier name for $\textsf{ba-ctx}(H, \mu)$. |

### Potential changes

| Symbol | Definition |
|---|---|
| $\tip(B)$ | The bc‑block at the tip of the headers in bft‑block $B$, i.e. $B\dot\headersbc[\sigma-1]$. |
| $\besttip(B)$ | The tip with the highest score of those mentioned in bft‑block $B$. |
| $\Sigma$ | A longer confirmation depth than $\sigma$, such as $2\sigma$, required after a fork has been detected. |
| $\bcisforked$ | A field of bft‑proposals and bft‑blocks, recording that a fork has been detected and not yet resolved. |
| $\mathsf{enter\_forked}(B)$, $\mathsf{exit\_forked}(B)$ | The conditions for $\bcisforked$ to become true or false at bft‑block $B$. The latter takes precedence. |
| $\mathsf{baseline\_snapshot}(B)$ | The original definition of $\snapshot(B)$, when $\snapshot$ is redefined to take account of $\bcisforked$. |
| $(\delta, \mu)$ | Thresholds for identifying competing bc‑chains. $\delta$ is how close in score a chain must be to the bc‑best‑chain, measured in blocks; $\mu > \delta$ is the least rollback depth considered significant. |
| $\lsf$ | The last *seen* final bft‑block. |
| $\mathsf{lsf\_at\_crisis}$ | The value of $\lsf$ when the “crisis flag” was set. (This reading is inferred from context; the text does not define the symbol.) |
| $S(H)$ | A proposed alternative for the last snapshot, given bc‑block $H$. Several variants are considered, all marked as broken. |
| $\mathsf{bc\_headers}$ | Another name for the $\headersbc$ field. |
| $H\dot\mathsf{parent\_bft}$ | The parent bft‑block of a bc‑block $H$ that is also a bft‑proposal. |
| $H\dot\mathsf{{*}\_bft}$ | Either of $H\dot\mathsf{parent\_bft}$ or $H\dot\contextbft$. |
| $H\dot\mathsf{pubkey}$ | The public key of the producer of $H$, used to verify its signature on the resulting bft‑block. |
| $\mathsf{parent}_{\bft}(P)$ | The parent bft‑block of a bft‑proposal $P$. |
| $(H, \proof_H)$ | The content of a bft‑block, when the bc‑block $H$ takes the place of the bft‑proposal. |

## Symbols from other papers

These symbols are used mainly in quotations, or in discussion of them. For the original definitions, see the papers cited in the text.

| Symbol | Definition |
|---|---|
| $\Delta$ | The upper bound on message delivery time, in a synchronous or partially synchronous network. |
| $\GST$, GST | Global Stabilization Time: the time after which the bound $\Delta$ is assumed to hold. |
| $\GAT$ | Global Awake Time: the time after which all honest nodes are assumed to be awake. |
| $L$ (as a time) | In [DLS1988], an upper bound on the time after GST required to reach consensus. |
| *C*$(\max(\GST, \GAT))$ | In [NTT2020], a time after which $\Pi_{\lc}$ is secure. It depends on the later of $\GST$ and $\GAT$. |
| $T_{\confirm}$ | In [NTT2020], the confirmation time of $\Pi_{\lc}$. |
| $\epsilon$, $A_\epsilon$, $a_\epsilon$ | In [NTT2020], an arbitrary positive number, and constants depending on it, in a bound on the probability of error. |
| $\mathcal{A}_2(\beta)$, $\mathcal{A}_2$, $\mathcal{Z}_2$ | In [NTT2020], the adversary and the environment that model a synchronous network with dynamic participation. |
| $\mathcal{A}^*_2$ | In [NTT2020], the adversary $\mathcal{A}_2(\beta)$ for $\beta = \frac{1}{2}$. |
| $\beta$ | In [NTT2020], a bound on the fraction of awake nodes that are adversarial. |
| $2n/3$ | In [CS2020], the number of votes out of $n$ players needed to notarize a block. |
| $\view$, $\view^r$ | In [PSS2016], the record of an execution; that record up to round $r$. |
| $\mathcal{C}_i^r(\view)$ | In [PSS2016], the chain of player $i$ at round $r$ of the execution $\view$. |
| $\consistent^T(\view)$ | In [PSS2016], $1$ if the execution $\view$ satisfies consistency, when the last $T$ records of a chain are ignored. |
| $\ell$ | In [PSS2016], the number of records that must match, i.e. all but the last $T$. |
| $\mathcal{C}_1$, $\mathcal{C}_2$ | In [GKL2020], the chains adopted by players $P_1$ and $P_2$ at rounds $r_1$ and $r_2$. |
| $\mathcal{C}^{\trunc k}$ | In [GKL2020], the chain $\mathcal{C}$ with its last $k$ blocks removed. |
| <font style="font-variant: small-caps;">view</font>$^{t,n}_{\Pi,\mathcal{A},\mathcal{Z}}$ | In [GKL2020], the view of an execution of $\Pi$ by $n$ players, of which up to $t$ are corrupted, with adversary $\mathcal{A}$ and environment $\mathcal{Z}$. |
| $\mathsf{PoWAveragingWindow}$ | In the Zcash protocol specification, the number of blocks ($17$) over which difficulty is averaged. |
| $\mathsf{PoWMedianBlockSpan}$ | In the Zcash protocol specification, the number of blocks ($11$) over which each median timestamp is taken. |
