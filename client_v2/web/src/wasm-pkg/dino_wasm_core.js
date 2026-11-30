/* @ts-self-types="./dino_wasm_core.d.ts" */

export class WorldEngine {
    __destroy_into_raw() {
        const ptr = this.__wbg_ptr;
        this.__wbg_ptr = 0;
        WorldEngineFinalization.unregister(this);
        return ptr;
    }
    free() {
        const ptr = this.__destroy_into_raw();
        wasm.__wbg_worldengine_free(ptr, 0);
    }
    /**
     * @param {number} px_size
     * @returns {Uint8Array}
     */
    build_minimap_rgba(px_size) {
        const ret = wasm.worldengine_build_minimap_rgba(this.__wbg_ptr, px_size);
        var v1 = getArrayU8FromWasm0(ret[0], ret[1]).slice();
        wasm.__wbindgen_free(ret[0], ret[1] * 1, 1);
        return v1;
    }
    /**
     * @param {number} cx
     * @param {number} cz
     * @param {number} grid_size
     */
    build_terrain_chunk(cx, cz, grid_size) {
        wasm.worldengine_build_terrain_chunk(this.__wbg_ptr, cx, cz, grid_size);
    }
    build_terrain() {
        wasm.worldengine_build_terrain(this.__wbg_ptr);
    }
    /**
     * @param {number} growth
     * @returns {number}
     */
    calc_growth_visual_scale(growth) {
        const ret = wasm.worldengine_calc_growth_visual_scale(this.__wbg_ptr, growth);
        return ret;
    }
    /**
     * @param {number} cx
     * @param {number} cz
     * @param {number} layer_id
     * @returns {number}
     */
    chunk_layer_count(cx, cz, layer_id) {
        const ret = wasm.worldengine_chunk_layer_count(this.__wbg_ptr, cx, cz, layer_id);
        return ret >>> 0;
    }
    /**
     * @param {number} player_x
     * @param {number} player_z
     * @param {number} tree_max
     * @param {number} rock_max
     * @param {number} detail_max
     * @param {number} density_limit
     */
    cull_props(player_x, player_z, tree_max, rock_max, detail_max, density_limit) {
        wasm.worldengine_cull_props(this.__wbg_ptr, player_x, player_z, tree_max, rock_max, detail_max, density_limit);
    }
    /**
     * @param {number} cam_x
     * @param {number} cam_z
     * @param {Float32Array | number[]} frustum_planes
     * @param {number} tree_near
     * @param {number} tree_far
     * @param {number} rock_near
     * @param {number} rock_far
     * @param {number} detail_max
     * @param {number} density_limit
     */
    cull_props_frustum(cam_x, cam_z, frustum_planes, tree_near, tree_far, rock_near, rock_far, detail_max, density_limit) {
        const val2 = +cam_x;
        const val3 = +cam_z;
        const val4 = +tree_near;
        const val5 = +tree_far;
        const val6 = +rock_near;
        const val7 = +rock_far;
        const val8 = +detail_max;
        const val9 = +density_limit;
        const ptr0 = passArrayF32ToWasm0(frustum_planes, wasm.__wbindgen_malloc);
        const len0 = WASM_VECTOR_LEN;
        wasm.worldengine_cull_props_frustum(this.__wbg_ptr, val2, val3, ptr0, len0, val4, val5, val6, val7, val8, val9);
    }
    /**
     * @param {number} cx
     * @param {number} cz
     * @param {number} layer_id
     * @param {Float32Array} out_bounds
     * @returns {boolean}
     */
    get_chunk_layer_bounds(cx, cz, layer_id, out_bounds) {
        const val2 = +cx;
        const val3 = +cz;
        const val4 = +layer_id;
        var ptr0 = passArrayF32ToWasm0(out_bounds, wasm.__wbindgen_malloc);
        var len0 = WASM_VECTOR_LEN;
        const ret = wasm.worldengine_get_chunk_layer_bounds(this.__wbg_ptr, val2, val3, val4, ptr0, len0, out_bounds);
        return ret !== 0;
    }
    /**
     * @param {number} x
     * @param {number} z
     * @returns {number}
     */
    get_entity_ground_height(x, z) {
        const ret = wasm.worldengine_get_entity_ground_height(this.__wbg_ptr, x, z);
        return ret;
    }
    /**
     * @param {number} x
     * @param {number} z
     * @returns {number}
     */
    get_mesh_terrain_height(x, z) {
        const ret = wasm.worldengine_get_mesh_terrain_height(this.__wbg_ptr, x, z);
        return ret;
    }
    /**
     * @param {number} x
     * @param {number} z
     * @returns {number}
     */
    get_terrain_height(x, z) {
        const ret = wasm.worldengine_get_terrain_height(this.__wbg_ptr, x, z);
        return ret;
    }
    /**
     * @param {number} x
     * @param {number} z
     * @returns {boolean}
     */
    is_inside_lake(x, z) {
        const ret = wasm.worldengine_is_inside_lake(this.__wbg_ptr, x, z);
        return ret !== 0;
    }
    /**
     * @param {number} x
     * @param {number} z
     * @returns {boolean}
     */
    is_near_water(x, z) {
        const ret = wasm.worldengine_is_near_water(this.__wbg_ptr, x, z);
        return ret !== 0;
    }
    /**
     * @param {number} layer_id
     * @returns {number}
     */
    layer_capacity(layer_id) {
        const ret = wasm.worldengine_layer_capacity(this.__wbg_ptr, layer_id);
        return ret >>> 0;
    }
    constructor() {
        const ret = wasm.worldengine_new();
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        this.__wbg_ptr = ret[0];
        WorldEngineFinalization.register(this, this.__wbg_ptr, this);
        return this;
    }
    /**
     * @returns {number}
     */
    prop_chunk_grid() {
        const ret = wasm.worldengine_prop_chunk_grid(this.__wbg_ptr);
        return ret >>> 0;
    }
    /**
     * @param {number} x
     * @param {number} z
     * @param {number} radius
     * @param {number} step_height
     * @param {Float64Array} out_xyz
     */
    resolve_entity_pos_3d(x, z, radius, step_height, out_xyz) {
        const val2 = +x;
        const val3 = +z;
        const val4 = +radius;
        const val5 = +step_height;
        var ptr0 = passArrayF64ToWasm0(out_xyz, wasm.__wbindgen_malloc);
        var len0 = WASM_VECTOR_LEN;
        wasm.worldengine_resolve_entity_pos_3d(this.__wbg_ptr, val2, val3, val4, val5, ptr0, len0, out_xyz);
    }
    /**
     * Giải va chạm 3D + tính luôn góc nghiêng bám địa hình & đá (pitch, roll) trong 1 lần gọi WASM.
     * `out_pose`: `[rx, ry, rz, pitch, roll]` (độ dài >= 5).
     * @param {number} x
     * @param {number} z
     * @param {number} rot
     * @param {number} radius
     * @param {number} step_height
     * @param {number} half_len
     * @param {number} half_width
     * @param {Float64Array} out_pose
     */
    resolve_entity_pose_3d(x, z, rot, radius, step_height, half_len, half_width, out_pose) {
        const val2 = +x;
        const val3 = +z;
        const val4 = +rot;
        const val5 = +radius;
        const val6 = +step_height;
        const val7 = +half_len;
        const val8 = +half_width;
        var ptr0 = passArrayF64ToWasm0(out_pose, wasm.__wbindgen_malloc);
        var len0 = WASM_VECTOR_LEN;
        wasm.worldengine_resolve_entity_pose_3d(this.__wbg_ptr, val2, val3, val4, val5, val6, val7, val8, ptr0, len0, out_pose);
    }
    /**
     * @param {number} x
     * @param {number} z
     * @param {number} radius
     * @param {Float64Array} out_xyz
     */
    resolve_player_pos(x, z, radius, out_xyz) {
        const val2 = +x;
        const val3 = +z;
        const val4 = +radius;
        var ptr0 = passArrayF64ToWasm0(out_xyz, wasm.__wbindgen_malloc);
        var len0 = WASM_VECTOR_LEN;
        wasm.worldengine_resolve_player_pos(this.__wbg_ptr, val2, val3, val4, ptr0, len0, out_xyz);
    }
    /**
     * Tính góc nghiêng bám địa hình & đá cho Bot AI / Remote Player (`out_tilt`: `[pitch, roll]`).
     * @param {number} x
     * @param {number} z
     * @param {number} rot
     * @param {number} half_len
     * @param {number} half_width
     * @param {number} step_height
     * @param {Float32Array} out_tilt
     */
    sample_surface_tilt(x, z, rot, half_len, half_width, step_height, out_tilt) {
        const val2 = +x;
        const val3 = +z;
        const val4 = +rot;
        const val5 = +half_len;
        const val6 = +half_width;
        const val7 = +step_height;
        var ptr0 = passArrayF32ToWasm0(out_tilt, wasm.__wbindgen_malloc);
        var len0 = WASM_VECTOR_LEN;
        wasm.worldengine_sample_surface_tilt(this.__wbg_ptr, val2, val3, val4, val5, val6, val7, ptr0, len0, out_tilt);
    }
    /**
     * @param {Float32Array | number[]} positions
     * @param {Float32Array | number[]} normals
     * @param {Float32Array | number[]} uvs
     * @param {Uint32Array | number[]} indices
     * @param {number} target_tris
     * @param {boolean} alpha_mask
     * @returns {number}
     */
    simplify_env_mesh(positions, normals, uvs, indices, target_tris, alpha_mask) {
        const val5 = +target_tris;
        const val6 = +alpha_mask;
        let ptr0, len0, ptr1, len1, ptr2, len2, ptr3, len3;
        try {
            ptr0 = passArrayF32ToWasm0(positions, wasm.__wbindgen_malloc);
            len0 = WASM_VECTOR_LEN;
            ptr1 = passArrayF32ToWasm0(normals, wasm.__wbindgen_malloc);
            len1 = WASM_VECTOR_LEN;
            ptr2 = passArrayF32ToWasm0(uvs, wasm.__wbindgen_malloc);
            len2 = WASM_VECTOR_LEN;
            ptr3 = passArray32ToWasm0(indices, wasm.__wbindgen_malloc);
            len3 = WASM_VECTOR_LEN;
        } catch (e) {
            if (ptr3) { wasm.__wbindgen_free(ptr3, len3 * 4, 4); }
            if (ptr2) { wasm.__wbindgen_free(ptr2, len2 * 4, 4); }
            if (ptr1) { wasm.__wbindgen_free(ptr1, len1 * 4, 4); }
            if (ptr0) { wasm.__wbindgen_free(ptr0, len0 * 4, 4); }
            throw e;
        }
        const ret = wasm.worldengine_simplify_env_mesh(this.__wbg_ptr, ptr0, len0, ptr1, len1, ptr2, len2, ptr3, len3, val5, val6);
        return ret >>> 0;
    }
    /**
     * @returns {Uint32Array}
     */
    take_opt_indices() {
        const ret = wasm.worldengine_take_opt_indices(this.__wbg_ptr);
        var v1 = getArrayU32FromWasm0(ret[0], ret[1]).slice();
        wasm.__wbindgen_free(ret[0], ret[1] * 4, 4);
        return v1;
    }
    /**
     * @returns {Float32Array}
     */
    take_opt_normals() {
        const ret = wasm.worldengine_take_opt_normals(this.__wbg_ptr);
        var v1 = getArrayF32FromWasm0(ret[0], ret[1]).slice();
        wasm.__wbindgen_free(ret[0], ret[1] * 4, 4);
        return v1;
    }
    /**
     * @returns {Float32Array}
     */
    take_opt_positions() {
        const ret = wasm.worldengine_take_opt_positions(this.__wbg_ptr);
        var v1 = getArrayF32FromWasm0(ret[0], ret[1]).slice();
        wasm.__wbindgen_free(ret[0], ret[1] * 4, 4);
        return v1;
    }
    /**
     * @returns {Float32Array}
     */
    take_opt_uvs() {
        const ret = wasm.worldengine_take_opt_uvs(this.__wbg_ptr);
        var v1 = getArrayF32FromWasm0(ret[0], ret[1]).slice();
        wasm.__wbindgen_free(ret[0], ret[1] * 4, 4);
        return v1;
    }
    /**
     * @returns {Float32Array}
     */
    take_terrain_colors() {
        const ret = wasm.worldengine_take_terrain_colors(this.__wbg_ptr);
        var v1 = getArrayF32FromWasm0(ret[0], ret[1]).slice();
        wasm.__wbindgen_free(ret[0], ret[1] * 4, 4);
        return v1;
    }
    /**
     * @returns {Uint32Array}
     */
    take_terrain_indices() {
        const ret = wasm.worldengine_take_terrain_indices(this.__wbg_ptr);
        var v1 = getArrayU32FromWasm0(ret[0], ret[1]).slice();
        wasm.__wbindgen_free(ret[0], ret[1] * 4, 4);
        return v1;
    }
    /**
     * @returns {Float32Array}
     */
    take_terrain_normals() {
        const ret = wasm.worldengine_take_terrain_normals(this.__wbg_ptr);
        var v1 = getArrayF32FromWasm0(ret[0], ret[1]).slice();
        wasm.__wbindgen_free(ret[0], ret[1] * 4, 4);
        return v1;
    }
    /**
     * @returns {Float32Array}
     */
    take_terrain_positions() {
        const ret = wasm.worldengine_take_terrain_positions(this.__wbg_ptr);
        var v1 = getArrayF32FromWasm0(ret[0], ret[1]).slice();
        wasm.__wbindgen_free(ret[0], ret[1] * 4, 4);
        return v1;
    }
    /**
     * @returns {Float32Array}
     */
    take_terrain_uvs() {
        const ret = wasm.worldengine_take_terrain_uvs(this.__wbg_ptr);
        var v1 = getArrayF32FromWasm0(ret[0], ret[1]).slice();
        wasm.__wbindgen_free(ret[0], ret[1] * 4, 4);
        return v1;
    }
    /**
     * @param {number} cx
     * @param {number} cz
     * @param {number} layer_id
     * @param {Float32Array} dst
     * @returns {number}
     */
    write_chunk_layer_matrices(cx, cz, layer_id, dst) {
        const ret = wasm.worldengine_write_chunk_layer_matrices(this.__wbg_ptr, cx, cz, layer_id, dst);
        return ret >>> 0;
    }
    /**
     * @param {number} layer_id
     * @param {Float32Array} dst
     * @returns {number}
     */
    write_layer_far_matrices(layer_id, dst) {
        const ret = wasm.worldengine_write_layer_far_matrices(this.__wbg_ptr, layer_id, dst);
        return ret >>> 0;
    }
    /**
     * @param {number} layer_id
     * @param {Float32Array} dst
     * @returns {number}
     */
    write_layer_matrices(layer_id, dst) {
        const ret = wasm.worldengine_write_layer_matrices(this.__wbg_ptr, layer_id, dst);
        return ret >>> 0;
    }
    /**
     * @param {number} layer_id
     * @param {Float32Array} dst
     * @returns {number}
     */
    write_layer_near_matrices(layer_id, dst) {
        const ret = wasm.worldengine_write_layer_near_matrices(this.__wbg_ptr, layer_id, dst);
        return ret >>> 0;
    }
}
if (Symbol.dispose) WorldEngine.prototype[Symbol.dispose] = WorldEngine.prototype.free;
function __wbg_get_imports() {
    const import0 = {
        __proto__: null,
        __wbg___wbindgen_copy_to_typed_array_680b191e71920dc1: function(arg0, arg1, arg2) {
            new Uint8Array(arg2.buffer, arg2.byteOffset, arg2.byteLength).set(getArrayU8FromWasm0(arg0, arg1));
        },
        __wbg___wbindgen_throw_4c88d8bf264fd984: function(arg0, arg1) {
            throw new Error(getStringFromWasm0(arg0, arg1));
        },
        __wbg_set_06b83ca632e9a5b3: function(arg0, arg1, arg2) {
            arg0.set(arg1, arg2 >>> 0);
        },
        __wbindgen_generic_0000000000000001: function(arg0, arg1) {
            // Cast intrinsic for `Ref(Slice(F32)) -> NamedExternref("Float32Array")`.
            const ret = getArrayF32FromWasm0(arg0, arg1);
            return ret;
        },
        __wbindgen_generic_0000000000000002: function(arg0, arg1) {
            // Cast intrinsic for `Ref(String) -> Externref`.
            const ret = getStringFromWasm0(arg0, arg1);
            return ret;
        },
        __wbindgen_init_externref_table: function() {
            const table = wasm.__wbindgen_externrefs;
            table.set(0, undefined);
            table.set(1024, undefined);
            table.set(1025, null);
            table.set(1026, true);
            table.set(1027, false);
        },
    };
    return {
        __proto__: null,
        "./dino_wasm_core_bg.js": import0,
    };
}

const WorldEngineFinalization = (typeof FinalizationRegistry === 'undefined')
    ? { register: () => {}, unregister: () => {} }
    : new FinalizationRegistry(ptr => wasm.__wbg_worldengine_free(ptr, 1));

function getArrayF32FromWasm0(ptr, len) {
    ptr = ptr >>> 0;
    return getFloat32ArrayMemory0().subarray(ptr / 4, ptr / 4 + len);
}

function getArrayU32FromWasm0(ptr, len) {
    ptr = ptr >>> 0;
    return getUint32ArrayMemory0().subarray(ptr / 4, ptr / 4 + len);
}

function getArrayU8FromWasm0(ptr, len) {
    ptr = ptr >>> 0;
    return getUint8ArrayMemory0().subarray(ptr / 1, ptr / 1 + len);
}

let cachedFloat32ArrayMemory0 = null;
function getFloat32ArrayMemory0() {
    if (cachedFloat32ArrayMemory0 === null || cachedFloat32ArrayMemory0.byteLength === 0) {
        cachedFloat32ArrayMemory0 = new Float32Array(wasm.memory.buffer);
    }
    return cachedFloat32ArrayMemory0;
}

let cachedFloat64ArrayMemory0 = null;
function getFloat64ArrayMemory0() {
    if (cachedFloat64ArrayMemory0 === null || cachedFloat64ArrayMemory0.byteLength === 0) {
        cachedFloat64ArrayMemory0 = new Float64Array(wasm.memory.buffer);
    }
    return cachedFloat64ArrayMemory0;
}

function getStringFromWasm0(ptr, len) {
    ptr = ptr >>> 0;
    return decodeText(getUint8ArrayMemory0().subarray(ptr, ptr + len));
}

let cachedUint32ArrayMemory0 = null;
function getUint32ArrayMemory0() {
    if (cachedUint32ArrayMemory0 === null || cachedUint32ArrayMemory0.byteLength === 0) {
        cachedUint32ArrayMemory0 = new Uint32Array(wasm.memory.buffer);
    }
    return cachedUint32ArrayMemory0;
}

let cachedUint8ArrayMemory0 = null;
function getUint8ArrayMemory0() {
    if (cachedUint8ArrayMemory0 === null || cachedUint8ArrayMemory0.byteLength === 0) {
        cachedUint8ArrayMemory0 = new Uint8Array(wasm.memory.buffer);
    }
    return cachedUint8ArrayMemory0;
}

function passArray32ToWasm0(arg, malloc) {
    const ptr = malloc(arg.length * 4, 4) >>> 0;
    getUint32ArrayMemory0().set(arg, ptr / 4);
    WASM_VECTOR_LEN = arg.length;
    return ptr;
}

function passArrayF32ToWasm0(arg, malloc) {
    const ptr = malloc(arg.length * 4, 4) >>> 0;
    getFloat32ArrayMemory0().set(arg, ptr / 4);
    WASM_VECTOR_LEN = arg.length;
    return ptr;
}

function passArrayF64ToWasm0(arg, malloc) {
    const ptr = malloc(arg.length * 8, 8) >>> 0;
    getFloat64ArrayMemory0().set(arg, ptr / 8);
    WASM_VECTOR_LEN = arg.length;
    return ptr;
}

function takeFromExternrefTable0(idx) {
    const value = wasm.__wbindgen_externrefs.get(idx);
    wasm.__externref_table_dealloc(idx);
    return value;
}

let cachedTextDecoder = new TextDecoder('utf-8', { ignoreBOM: true });
cachedTextDecoder.decode();
const MAX_SAFARI_DECODE_BYTES = 2146435072;
let numBytesDecoded = 0;
function decodeText(bytes) {
    numBytesDecoded += bytes.length;
    if (numBytesDecoded >= MAX_SAFARI_DECODE_BYTES) {
        cachedTextDecoder = new TextDecoder('utf-8', { ignoreBOM: true });
        cachedTextDecoder.decode();
        numBytesDecoded = bytes.length;
    }
    return cachedTextDecoder.decode(bytes);
}

let WASM_VECTOR_LEN = 0;

let wasmModule, wasmInstance, wasm;
function __wbg_finalize_init(instance, module) {
    wasmInstance = instance;
    wasm = instance.exports;
    wasmModule = module;
    cachedFloat32ArrayMemory0 = null;
    cachedFloat64ArrayMemory0 = null;
    cachedUint32ArrayMemory0 = null;
    cachedUint8ArrayMemory0 = null;
    wasm.__wbindgen_start();
    return wasm;
}

async function __wbg_load(module, imports) {
    if (typeof Response === 'function' && module instanceof Response) {
        if (!module.ok) {
            throw new Error(`failed to fetch Wasm: ${module.status} ${module.statusText} fetching '${module.url}'`);
        }

        if (typeof WebAssembly.instantiateStreaming === 'function') {
            try {
                return await WebAssembly.instantiateStreaming(module, imports);
            } catch (e) {
                const validResponse = expectedResponseType(module.type);

                if (validResponse && module.headers.get('Content-Type') !== 'application/wasm') {
                    console.warn("`WebAssembly.instantiateStreaming` failed because your server does not serve Wasm with `application/wasm` MIME type. Falling back to `WebAssembly.instantiate` which is slower. Original error:\n", e);

                } else { throw e; }
            }
        }

        const bytes = await module.arrayBuffer();
        return await WebAssembly.instantiate(bytes, imports);
    } else {
        const instance = await WebAssembly.instantiate(module, imports);

        if (instance instanceof WebAssembly.Instance) {
            return { instance, module };
        } else {
            return instance;
        }
    }

    function expectedResponseType(type) {
        switch (type) {
            case 'basic': case 'cors': case 'default': return true;
        }
        return false;
    }
}

function initSync(module) {
    if (wasm !== undefined) return wasm;


    if (module !== undefined) {
        if (Object.getPrototypeOf(module) === Object.prototype) {
            ({module} = module)
        } else {
            console.warn('using deprecated parameters for `initSync()`; pass a single object instead')
        }
    }

    const imports = __wbg_get_imports();
    if (!(module instanceof WebAssembly.Module)) {
        module = new WebAssembly.Module(module);
    }
    const instance = new WebAssembly.Instance(module, imports);
    return __wbg_finalize_init(instance, module);
}

let __wbg_init_promise;
async function __wbg_init(module_or_path) {
    if (wasm !== undefined) return wasm;
    if (__wbg_init_promise === undefined) {
        __wbg_init_promise = __wbg_init_once(module_or_path);
        __wbg_init_promise.catch(() => { __wbg_init_promise = undefined; });
    }
    return __wbg_init_promise;
}

async function __wbg_init_once(module_or_path) {

    if (module_or_path !== undefined) {
        if (Object.getPrototypeOf(module_or_path) === Object.prototype) {
            ({module_or_path} = module_or_path)
        } else {
            console.warn('using deprecated parameters for the initialization function; pass a single object instead')
        }
    }

    if (module_or_path === undefined) {
        module_or_path = new URL('dino_wasm_core_bg.wasm', import.meta.url);
    }
    const imports = __wbg_get_imports();

    if (typeof module_or_path === 'string' || (typeof Request === 'function' && module_or_path instanceof Request) || (typeof URL === 'function' && module_or_path instanceof URL)) {
        module_or_path = fetch(module_or_path);
    }

    const { instance, module } = await __wbg_load(await module_or_path, imports);

    return __wbg_finalize_init(instance, module);
}

export { initSync, __wbg_init as default };
