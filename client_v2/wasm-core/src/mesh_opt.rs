use std::collections::{HashMap, HashSet};

#[derive(Default)]
pub struct SimplifiedMeshBuffers {
    pub positions: Vec<f32>,
    pub normals: Vec<f32>,
    pub uvs: Vec<f32>,
    pub indices: Vec<u32>,
}

/// Rút gọn lưới .glb môi trường (đá/thân cây/cành lá) ngay trong Rust WASM để giữ nguyên dáng model thật mà giảm mạnh tam giác cho iGPU.
pub fn simplify_mesh_buffers(
    positions: &[f32],
    normals: &[f32],
    uvs: &[f32],
    indices: &[u32],
    target_tris: u32,
    alpha_mask: bool,
) -> SimplifiedMeshBuffers {
    let vert_count = positions.len() / 3;
    let tri_count = indices.len() / 3;
    if vert_count == 0 || tri_count == 0 {
        return SimplifiedMeshBuffers::default();
    }

    let has_normals = normals.len() >= vert_count * 3;
    let has_uvs = uvs.len() >= vert_count * 2;

    if target_tris == 0 || (tri_count as u32) <= target_tris {
        return copy_raw_buffers(positions, normals, uvs, indices, vert_count, has_normals, has_uvs);
    }

    if alpha_mask {
        if let Some(thinned) =
            try_thin_foliage_components(positions, normals, uvs, indices, target_tris, has_normals, has_uvs)
        {
            return thinned;
        }
    }

    simplify_surface_clustering(
        positions,
        normals,
        uvs,
        indices,
        target_tris,
        has_normals,
        has_uvs,
    )
}

fn copy_raw_buffers(
    positions: &[f32],
    normals: &[f32],
    uvs: &[f32],
    indices: &[u32],
    vert_count: usize,
    has_normals: bool,
    has_uvs: bool,
) -> SimplifiedMeshBuffers {
    let norm_vec = if has_normals {
        normals[..vert_count * 3].to_vec()
    } else {
        let mut n = Vec::with_capacity(vert_count * 3);
        for _ in 0..vert_count {
            n.extend_from_slice(&[0.0, 1.0, 0.0]);
        }
        n
    };
    let uv_vec = if has_uvs {
        uvs[..vert_count * 2].to_vec()
    } else {
        vec![0.0; vert_count * 2]
    };

    SimplifiedMeshBuffers {
        positions: positions[..vert_count * 3].to_vec(),
        normals: norm_vec,
        uvs: uv_vec,
        indices: indices[..(indices.len() / 3) * 3].to_vec(),
    }
}

fn find_root(parent: &mut [i32], mut x: usize) -> usize {
    while parent[x] >= 0 {
        let p = parent[x] as usize;
        if parent[p] >= 0 {
            parent[x] = parent[p];
        }
        x = p;
    }
    x
}

fn union_roots(parent: &mut [i32], a: usize, b: usize) {
    let mut ra = find_root(parent, a);
    let mut rb = find_root(parent, b);
    if ra == rb {
        return;
    }
    if parent[ra] > parent[rb] {
        std::mem::swap(&mut ra, &mut rb);
    }
    parent[ra] += parent[rb];
    parent[rb] = ra as i32;
}

fn expand_morton_10(v: u32) -> u32 {
    let mut x = v & 0x3ff;
    x = (x | (x << 16)) & 0x0300_00ff;
    x = (x | (x << 8)) & 0x0300_f00f;
    x = (x | (x << 4)) & 0x030c_30c3;
    x = (x | (x << 2)) & 0x0924_9249;
    x
}

/// Dành cho tán lá / kim thông rời (như pine_sapling 25,452 cụm kim): lọc thưa đều theo không gian Morton 3D và phồng nhẹ mỗi cụm giữ lại để giữ nguyên tán rậm mà giữ 100% UV chuẩn.
fn try_thin_foliage_components(
    positions: &[f32],
    normals: &[f32],
    uvs: &[f32],
    indices: &[u32],
    target_tris: u32,
    has_normals: bool,
    has_uvs: bool,
) -> Option<SimplifiedMeshBuffers> {
    let vert_count = positions.len() / 3;
    let tri_count = indices.len() / 3;

    let mut parent = vec![-1i32; vert_count];
    for t in 0..tri_count {
        let a = indices[t * 3] as usize;
        let b = indices[t * 3 + 1] as usize;
        let c = indices[t * 3 + 2] as usize;
        if a < vert_count && b < vert_count && c < vert_count {
            union_roots(&mut parent, a, b);
            union_roots(&mut parent, b, c);
        }
    }

    let mut root_to_comp = vec![u32::MAX; vert_count];
    let mut tri_comp = vec![0u32; tri_count];
    let mut comp_tris: Vec<u32> = Vec::new();
    let mut comp_count = 0usize;

    for t in 0..tri_count {
        let a = indices[t * 3] as usize;
        if a >= vert_count {
            continue;
        }
        let ra = find_root(&mut parent, a);
        let mut cid = root_to_comp[ra];
        if cid == u32::MAX {
            cid = comp_count as u32;
            root_to_comp[ra] = cid;
            comp_tris.push(0);
            comp_count += 1;
        }
        tri_comp[t] = cid;
        comp_tris[cid as usize] += 1;
    }

    // Chỉ dùng lọc cụm lá khi mô hình có nhiều mảnh lá/kim rời nhau (vd: pine_sapling 25k, spruce 622, fern 53)
    if comp_count < 24 {
        return None;
    }

    let mut comp_sum_x = vec![0.0f64; comp_count];
    let mut comp_sum_y = vec![0.0f64; comp_count];
    let mut comp_sum_z = vec![0.0f64; comp_count];
    let mut comp_vcnt = vec![0u32; comp_count];

    let mut min_p = [f32::MAX; 3];
    let mut max_p = [f32::MIN; 3];

    for v in 0..vert_count {
        let px = positions[v * 3];
        let py = positions[v * 3 + 1];
        let pz = positions[v * 3 + 2];
        min_p[0] = min_p[0].min(px);
        min_p[1] = min_p[1].min(py);
        min_p[2] = min_p[2].min(pz);
        max_p[0] = max_p[0].max(px);
        max_p[1] = max_p[1].max(py);
        max_p[2] = max_p[2].max(pz);

        let rv = find_root(&mut parent, v);
        let cid = root_to_comp[rv];
        if cid != u32::MAX {
            let ci = cid as usize;
            comp_sum_x[ci] += px as f64;
            comp_sum_y[ci] += py as f64;
            comp_sum_z[ci] += pz as f64;
            comp_vcnt[ci] += 1;
        }
    }

    let span_x = (max_p[0] - min_p[0]).max(1e-4);
    let span_y = (max_p[1] - min_p[1]).max(1e-4);
    let span_z = (max_p[2] - min_p[2]).max(1e-4);
    let axis_x = (min_p[0] + max_p[0]) * 0.5;
    let axis_z = (min_p[2] + max_p[2]) * 0.5;

    let mut comp_centroids = vec![[0.0f32; 3]; comp_count];
    let mut is_large_comp = vec![false; comp_count];
    let mut keep_comp = vec![false; comp_count];
    let mut large_tris = 0u32;
    let mut small_tris = 0u32;
    let mut small_comps: Vec<(u32, f32, usize)> = Vec::new();

    for ci in 0..comp_count {
        let n = comp_vcnt[ci].max(1) as f64;
        let cx = (comp_sum_x[ci] / n) as f32;
        let cy = (comp_sum_y[ci] / n) as f32;
        let cz = (comp_sum_z[ci] / n) as f32;
        comp_centroids[ci] = [cx, cy, cz];

        if comp_tris[ci] >= 12 {
            is_large_comp[ci] = true;
            keep_comp[ci] = true;
            large_tris += comp_tris[ci];
        } else {
            small_tris += comp_tris[ci];
            let qx = (((cx - min_p[0]) / span_x).clamp(0.0, 1.0) * 1023.0) as u32;
            let qy = (((cy - min_p[1]) / span_y).clamp(0.0, 1.0) * 1023.0) as u32;
            let qz = (((cz - min_p[2]) / span_z).clamp(0.0, 1.0) * 1023.0) as u32;
            let code =
                expand_morton_10(qx) | (expand_morton_10(qy) << 1) | (expand_morton_10(qz) << 2);
            let dx = cx - axis_x;
            let dz = cz - axis_z;
            small_comps.push((code, dx * dx + dz * dz, ci));
        }
    }

    let small_count = small_comps.len();
    if small_count == 0 {
        return None;
    }

    let small_target = target_tris.saturating_sub(large_tris);
    let avg_small_tris = (small_tris as f32 / small_count as f32).max(1.0);
    let desired_small =
        ((small_target as f32 / avg_small_tris).round() as usize).clamp(1.min(small_count), small_count);
    let keep_ratio = desired_small as f32 / small_count as f32;
    let puff = (1.0 / keep_ratio.powf(0.24)).clamp(1.0, 1.24);

    if small_count < 64 {
        small_comps.sort_unstable_by(|a, b| a.1.total_cmp(&b.1));
        for &(_, _, ci) in small_comps.iter().take(desired_small) {
            keep_comp[ci] = true;
        }
    } else {
        small_comps.sort_unstable_by_key(|item| item.0);
        for (sorted_idx, &(_, _, ci)) in small_comps.iter().enumerate() {
            let b0 = (sorted_idx * desired_small) / small_count;
            let b1 = ((sorted_idx + 1) * desired_small) / small_count;
            if b1 > b0 {
                keep_comp[ci] = true;
            }
        }
    }

    let est_tris = (target_tris as usize).min(tri_count);
    let mut old_to_new = vec![u32::MAX; vert_count];
    let mut out_pos = Vec::with_capacity(est_tris * 4);
    let mut out_norm = Vec::with_capacity(est_tris * 4);
    let mut out_uv = Vec::with_capacity(est_tris * 3);
    let mut out_idx = Vec::with_capacity(est_tris * 3);

    for t in 0..tri_count {
        let ci = tri_comp[t] as usize;
        if !keep_comp[ci] {
            continue;
        }
        let centroid = comp_centroids[ci];
        let comp_puff = if is_large_comp[ci] { 1.0 } else { puff };
        let a = indices[t * 3] as usize;
        let b = indices[t * 3 + 1] as usize;
        let c = indices[t * 3 + 2] as usize;
        if a >= vert_count || b >= vert_count || c >= vert_count {
            continue;
        }

        for orig in [a, b, c] {
            let mut mapped = old_to_new[orig];
            if mapped == u32::MAX {
                mapped = (out_pos.len() / 3) as u32;
                old_to_new[orig] = mapped;

                let px = centroid[0] + (positions[orig * 3] - centroid[0]) * comp_puff;
                let py = centroid[1] + (positions[orig * 3 + 1] - centroid[1]) * comp_puff;
                let pz = centroid[2] + (positions[orig * 3 + 2] - centroid[2]) * comp_puff;
                out_pos.extend_from_slice(&[px, py, pz]);

                if has_normals {
                    out_norm.extend_from_slice(&[
                        normals[orig * 3],
                        normals[orig * 3 + 1],
                        normals[orig * 3 + 2],
                    ]);
                } else {
                    out_norm.extend_from_slice(&[0.0, 1.0, 0.0]);
                }

                if has_uvs {
                    out_uv.extend_from_slice(&[uvs[orig * 2], uvs[orig * 2 + 1]]);
                } else {
                    out_uv.extend_from_slice(&[0.0, 0.0]);
                }
            }
            out_idx.push(mapped);
        }
    }

    if out_idx.is_empty() {
        return None;
    }

    Some(SimplifiedMeshBuffers {
        positions: out_pos,
        normals: out_norm,
        uvs: out_uv,
        indices: out_idx,
    })
}

fn simplify_surface_clustering(
    positions: &[f32],
    normals: &[f32],
    uvs: &[f32],
    indices: &[u32],
    target_tris: u32,
    has_normals: bool,
    has_uvs: bool,
) -> SimplifiedMeshBuffers {
    let vert_count = positions.len() / 3;
    let mut min_p = [f32::MAX; 3];
    let mut max_p = [f32::MIN; 3];
    for v in 0..vert_count {
        let px = positions[v * 3];
        let py = positions[v * 3 + 1];
        let pz = positions[v * 3 + 2];
        min_p[0] = min_p[0].min(px);
        min_p[1] = min_p[1].min(py);
        min_p[2] = min_p[2].min(pz);
        max_p[0] = max_p[0].max(px);
        max_p[1] = max_p[1].max(py);
        max_p[2] = max_p[2].max(pz);
    }

    let mut grid = ((target_tris as f32 / 3.5).sqrt().round() as u32).clamp(10, 48);
    let mut res = run_clustering_pass(
        positions,
        normals,
        uvs,
        indices,
        min_p,
        max_p,
        grid,
        has_normals,
        has_uvs,
    );

    let out_tris = (res.indices.len() / 3) as u32;
    if out_tris > target_tris.saturating_mul(135) / 100 && grid > 6 {
        let scale = (target_tris as f32 / out_tris.max(1) as f32).sqrt();
        let next_grid = ((grid as f32 * scale).round() as u32).clamp(5, grid - 1);
        if next_grid < grid {
            grid = next_grid;
            let retry = run_clustering_pass(
                positions,
                normals,
                uvs,
                indices,
                min_p,
                max_p,
                grid,
                has_normals,
                has_uvs,
            );
            if !retry.indices.is_empty() {
                res = retry;
            }
        }
    }

    if res.indices.is_empty() {
        return copy_raw_buffers(positions, normals, uvs, indices, vert_count, has_normals, has_uvs);
    }
    res
}

#[allow(clippy::too_many_arguments)]
fn run_clustering_pass(
    positions: &[f32],
    normals: &[f32],
    uvs: &[f32],
    indices: &[u32],
    min_p: [f32; 3],
    max_p: [f32; 3],
    grid: u32,
    has_normals: bool,
    has_uvs: bool,
) -> SimplifiedMeshBuffers {
    let vert_count = positions.len() / 3;
    let tri_count = indices.len() / 3;

    let sx = (grid as f32) / (max_p[0] - min_p[0]).max(1e-5);
    let sy = (grid as f32) / (max_p[1] - min_p[1]).max(1e-5);
    let sz = (grid as f32) / (max_p[2] - min_p[2]).max(1e-5);
    let max_g = (grid - 1) as i32;

    let mut cluster_map: HashMap<u64, u32> = HashMap::with_capacity(vert_count / 4 + 16);
    let mut vmap = vec![0u32; vert_count];

    let mut sum_pos: Vec<[f64; 3]> = Vec::new();
    let mut sum_norm: Vec<[f32; 3]> = Vec::new();
    let mut anchor_uv: Vec<[f32; 2]> = Vec::new();
    let mut sum_uv: Vec<[f64; 2]> = Vec::new();
    let mut uv_counts: Vec<u32> = Vec::new();
    let mut counts: Vec<u32> = Vec::new();

    for i in 0..vert_count {
        let px = positions[i * 3];
        let py = positions[i * 3 + 1];
        let pz = positions[i * 3 + 2];

        let gx = (((px - min_p[0]) * sx) as i32).clamp(0, max_g) as u64;
        let gy = (((py - min_p[1]) * sy) as i32).clamp(0, max_g) as u64;
        let gz = (((pz - min_p[2]) * sz) as i32).clamp(0, max_g) as u64;

        // Gom đỉnh thuần theo ô không gian 3D để bề mặt đá kín tuyệt đối, không bị xé lỗ tại đường cắt UV
        let key = (gx << 32) | (gy << 16) | gz;
        let cid = match cluster_map.get(&key) {
            Some(&id) => id,
            None => {
                let id = counts.len() as u32;
                cluster_map.insert(key, id);
                sum_pos.push([0.0; 3]);
                sum_norm.push([0.0; 3]);
                let au = if has_uvs { uvs[i * 2] } else { 0.0 };
                let av = if has_uvs { uvs[i * 2 + 1] } else { 0.0 };
                anchor_uv.push([au, av]);
                sum_uv.push([0.0; 2]);
                uv_counts.push(0);
                counts.push(0);
                id
            }
        };

        let idx = cid as usize;
        vmap[i] = cid;
        counts[idx] += 1;
        sum_pos[idx][0] += px as f64;
        sum_pos[idx][1] += py as f64;
        sum_pos[idx][2] += pz as f64;
        if has_normals {
            sum_norm[idx][0] += normals[i * 3];
            sum_norm[idx][1] += normals[i * 3 + 1];
            sum_norm[idx][2] += normals[i * 3 + 2];
        } else {
            sum_norm[idx][1] += 1.0;
        }
        if has_uvs {
            let u = uvs[i * 2];
            let v = uvs[i * 2 + 1];
            if (u - anchor_uv[idx][0]).abs() < 0.35 && (v - anchor_uv[idx][1]).abs() < 0.35 {
                sum_uv[idx][0] += u as f64;
                sum_uv[idx][1] += v as f64;
                uv_counts[idx] += 1;
            }
        }
    }

    let c_len = counts.len();
    let mut out_pos = Vec::with_capacity(c_len * 3);
    let mut out_norm = Vec::with_capacity(c_len * 3);
    let mut out_uv = Vec::with_capacity(c_len * 2);

    for i in 0..c_len {
        let inv = 1.0 / counts[i].max(1) as f64;
        out_pos.push((sum_pos[i][0] * inv) as f32);
        out_pos.push((sum_pos[i][1] * inv) as f32);
        out_pos.push((sum_pos[i][2] * inv) as f32);

        let nx = sum_norm[i][0];
        let ny = sum_norm[i][1];
        let nz = sum_norm[i][2];
        let n_len = (nx * nx + ny * ny + nz * nz).sqrt();
        if n_len > 1e-6 {
            out_norm.push(nx / n_len);
            out_norm.push(ny / n_len);
            out_norm.push(nz / n_len);
        } else {
            out_norm.extend_from_slice(&[0.0, 1.0, 0.0]);
        }

        if uv_counts[i] > 0 {
            let u_inv = 1.0 / uv_counts[i] as f64;
            out_uv.push((sum_uv[i][0] * u_inv) as f32);
            out_uv.push((sum_uv[i][1] * u_inv) as f32);
        } else {
            out_uv.push(anchor_uv[i][0]);
            out_uv.push(anchor_uv[i][1]);
        }
    }

    let mut seen_tris: HashSet<u128> = HashSet::with_capacity(tri_count / 8 + 32);
    let mut out_idx = Vec::with_capacity((tri_count / 4 + 32) * 3);

    for t in 0..tri_count {
        let ia = indices[t * 3] as usize;
        let ib = indices[t * 3 + 1] as usize;
        let ic = indices[t * 3 + 2] as usize;
        if ia >= vert_count || ib >= vert_count || ic >= vert_count {
            continue;
        }
        let a = vmap[ia];
        let b = vmap[ib];
        let c = vmap[ic];
        if a == b || b == c || c == a {
            continue;
        }

        let mut sorted = [a, b, c];
        sorted.sort_unstable();
        let tri_key = ((sorted[0] as u128) << 64) | ((sorted[1] as u128) << 32) | (sorted[2] as u128);
        if seen_tris.insert(tri_key) {
            out_idx.extend_from_slice(&[a, b, c]);
        }
    }

    SimplifiedMeshBuffers {
        positions: out_pos,
        normals: out_norm,
        uvs: out_uv,
        indices: out_idx,
    }
}
