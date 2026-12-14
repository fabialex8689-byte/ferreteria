<?php
    class ventas{
        //atributos
        private $conexion;

        public function __construct($conexion){
            $this->conexion = $conexion;
        }

        //metodos de clase

        public function consulta(){
            $sql = "SELECT v.*, i.nombre AS producto, c.nombre AS clientes, u.nombre AS usuario FROM ventas v
                    INNER JOIN inventario i ON v.id_producto = i.id_producto
                    INNER JOIN clientes c ON v.id_cliente = c.id_cliente
                    INNER JOIN usuario u ON v.id_usuario = u.id_usuario
                    ORDER BY v.id_venta DESC LIMIT 15;";
                
            $res = mysqli_query($this->conexion, $sql) or die(mysqli_error($this->conexion));

            $vec = [];
            while($row = mysqli_fetch_array($res)){
                $vec[] = $row;
            }
            return $vec;
        }
        
        public function insertar($params){
            $id_cliente= (int)$params->id_cliente;
            $id_usuario= (int)$params->id_usuario;
            $fecha = $params->fecha;
            
             //validar que el carrito tenga productos//
            if (!isset($params->productos) || empty($params->productos)) {
                $vec = [];
                $vec['resultado'] = "ERROR";
                $vec[ 'mensaje'] = "No hay productos en el carrito para registrar.";
                return $vec;
            }

            //validar stock disponible antes de vender//
            foreach ($params->productos as $item) {
                $id_producto = (int)$item->id_producto;
                $cantidad = (int)$item->cantidad;
            
                $res_stock = mysqli_query($this->conexion, "SELECT stock FROM inventario WHERE id_producto = $id_producto");
                $fila_prod = mysqli_fetch_assoc($res_stock);
                $stock_actual = (int)($fila_prod[ 'stock'] ?? 0);
                $nombre_prod = $fila_prod['nombre'] ?? "Producto #$id_producto";

                if ($stock_actual < $cantidad) {
                    $vec = [];
                    $vec['resultado'] = "ERROR";
                    $vec['mensaje'] = "Stock insuficiente para $nombre_prod. Disponible: $stock_actual unidades.";
                    return $vec;
                }    
            }
            //insertar cada producto del carrito y descontar stock//
            foreach ($params->productos as $item) {
                $id_producto = (int)$item->id_producto;
                $cantidad = (int)$item->cantidad;
                $precio = (float)$item->precio;
                $subtotal = (float)$item->subtotal;
                $iva = (float)$item->iva;
                $total = (float)$item->total;
            
                $sql = "INSERT INTO ventas(cantidad, precio, subtotal, iva, total, fecha, id_producto, id_cliente, id_usuario) 
                    VALUES($cantidad, $precio, $subtotal, $iva, $total, '$fecha', $id_producto, $id_cliente, $id_usuario)";

                mysqli_query($this->conexion, $sql) or die(mysqli_error($this->conexion));

                $sql_descuento = "UPDATE inventario SET stock = stock - $cantidad WHERE id_producto = $id_producto";
                mysqli_query($this->conexion, $sql_descuento) or die(mysqli_error($this->conexion));
            }
            $vec = [];
            $vec['resultado'] = "OK";
            $vec["mensaje"] = "Venta registrada y stock descontado";

            return $vec;
        }

        public function editar($id, $params){
            $id_venta = (int)$id;
            $nueva_cant = (int)$params->cantidad;
            $nuevo_prod = (int)$params->id_producto;

              //1. obtener la cantidad y producto que tenia la venta antes de editar//
            $res_anterior = mysqli_query($this->conexion, "SELECT id_producto, cantidad FROM ventas WHERE id_venta = $id_venta");
            $venta_ant = mysqli_fetch_assoc($res_anterior);

            if ($venta_ant) {
                $ant_prod = (int)$venta_ant['id_producto'];
                $ant_cant = (int)$venta_ant['cantidad'];
            
             //2. Verificar que haya stock suficiente para el cambio//
                $res_stock = mysqli_query($this->conexion, "SELECT stock, nombre FROM inventario WHERE id_producto = $nuevo_prod");
                $prod_info = mysqli_fetch_assoc($res_stock);
                $stock_disp = (int)($prod_info['stock'] ?? 0); 

            // Si es el mismo producto, el stock real disponible incluye lo que ya estaba reservado en esta venta
                if ($ant_prod === $nuevo_prod) {
                    $stock_disp += $ant_cant;
                }

                if ($stock_disp < $nueva_cant) {
                    $vec = [];
                    $vec['resultado'] = "ERROR";
                    $vec['mensaje'] = "Stock insuficiente para editar. Disponible máximo: $stock_disp unidades.";
                    return $vec;
                }

            // 3. Devolver al inventario la cantidad anterior y descontar la nueva//
                mysqli_query($this->conexion, "UPDATE inventario SET stock = stock + $ant_cant WHERE id_producto = $ant_prod");
                mysqli_query($this->conexion, "UPDATE inventario SET stock = stock - $nueva_cant WHERE id_producto = $nuevo_prod");
            }

            // 4. actualizar registro en la tabla//
            $sql = "UPDATE ventas SET cantidad = $nueva_cant, precio = $params->precio, subtotal = $params->subtotal, iva = $params->iva, total = $params->total, fecha = '$params->fecha', id_producto = $nuevo_prod, id_cliente = $params->id_cliente, id_usuario = $params->id_usuario WHERE id_venta = $id_venta";

            mysqli_query($this->conexion, $sql) or die(mysqli_error($this->conexion));

            $vec = [];
            $vec['resultado'] = "OK";
            $vec["mensaje"] = "Venta editada y stock actualizado en inventario";

            return $vec;
        }

        public function eliminar($id){
            //recuperar cantidad y producto antes de borrar para devolver a stock//
            $res_venta = mysqli_query($this->conexion, "SELECT id_producto, cantidad FROM ventas WHERE id_venta = $id");
            if ($fila = mysqli_fetch_assoc($res_venta)) {
                $id_prod = (int)$fila['id_producto'];
                $cant = (int)$fila['cantidad'];
                mysqli_query($this->conexion, "UPDATE inventario SET stock = stock + $cant WHERE id_producto = $id_prod");

            }

            $sql = "DELETE FROM ventas WHERE id_venta = $id";
            mysqli_query($this->conexion, $sql) or die(mysqli_error($this->conexion));

            $vec = [];
            $vec['resultado'] = "OK";
            $vec["mensaje"] = "Venta eliminada y stock restaurado";
            return $vec;

        }
        
    }

?>