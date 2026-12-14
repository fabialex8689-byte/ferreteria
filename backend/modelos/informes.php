<?php
    class informes{
        //atributos
        private $conexion;

        public function __construct($conexion){
            $this->conexion = $conexion;
        }

        //Historial completo de ventas

        public function consultaVentas(){
            $sql = "SELECT v.*, i.nombre AS producto, i.precio_compra, c.nombre AS clientes, u.nombre AS usuario FROM ventas v
                    INNER JOIN inventario i ON v.id_producto = i.id_producto
                    INNER JOIN clientes c ON v.id_cliente = c.id_cliente
                    INNER JOIN usuario u ON v.id_usuario = u.id_usuario
                    ORDER BY v.fecha DESC";

            $res = mysqli_query($this->conexion, $sql) or die(mysqli_error($this->conexion));

            $vec = [];
            while($row = mysqli_fetch_array($res)){
                $vec[] = $row;
            }
            return $vec;
        }

          // 2. Historial completo de compras e inversión
        public function consultaCompras(){
            $sql = "SELECT co.*, i.nombre AS producto, p.razon_social AS proveedor, u.nombre AS usuario
                    FROM compras co
                    INNER JOIN inventario i ON co.id_producto = i.id_producto
                    INNER JOIN proveedor p ON co.id_proveedor = p.id_proveedor
                    INNER JOIN usuario u ON co.id_usuario = u.id_usuario
                    ORDER BY co.fecha_registro DESC";
            $res = mysqli_query($this->conexion, $sql) or die(mysqli_error($this->conexion));

            $vec = [];
            while($row = mysqli_fetch_array($res)){
                $vec[] = $row;
            }
            return $vec;
        }
        
        // 3. Ranking de productos más vendidos (agrupado desde MySQL)
        public function productosMasVendidos(){
            $sql = "SELECT v.id_producto, i.nombre AS producto, SUM(v.cantidad) AS total_vendidos, SUM(v.total) AS total_ingresos 
                    FROM ventas v
                    INNER JOIN inventario i ON v.id_producto = i.id_producto
                    GROUP BY v.id_producto, i.nombre
                    ORDER BY total_vendidos DESC";
            $res = mysqli_query($this->conexion, $sql) or die(mysqli_error($this->conexion));

            $vec = [];
            while($row = mysqli_fetch_array($res)){
                $vec[] = $row;
            }
            return $vec;
        }
    }

?>