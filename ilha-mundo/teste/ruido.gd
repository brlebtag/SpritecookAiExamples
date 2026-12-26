extends SceneTree
func _init():
	var o = []
	for s in [2, 3, 15, 401]:
		var n = FastNoiseLite.new()
		n.seed = s
		n.frequency = 2.6 / 270.0
		for k in 500: o.append(n.get_noise_2d((k * 37) % 270, (k * 53) % 336))
	print("RUIDO", JSON.stringify(o))
	quit()
